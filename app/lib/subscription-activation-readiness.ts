import { db } from "./affiliate-db";

type Row = Record<string, unknown>;
const text = (value: unknown): string | null => typeof value === "string" ? value : null;
const bool = (value: unknown): boolean | null => typeof value === "boolean" ? value : null;
const integer = (value: unknown): string | null => typeof value === "string" && /^-?\d+$/.test(value)
  ? value : typeof value === "number" && Number.isSafeInteger(value) ? String(value) : null;
const rows = (value: unknown): Row[] => Array.isArray(value)
  ? value.filter((item): item is Row => item !== null && typeof item === "object" && !Array.isArray(item)) : [];

/** Catalog evidence only. Never initializes storage or reads a customer row. */
export async function subscriptionActivationReadiness() {
  const checkedAt = new Date().toISOString();
  try {
    const evidence = await db().begin("read only", async sql => {
      await sql`set local statement_timeout = '5s'`;
      // One bounded statement obtains the metadata. No source-table SELECT,
      // initializer, provider request, credential value or SQL text is exposed.
      const [record] = await sql`
        select current_user as runtime_role, current_schema() as schema,
          to_regclass('os_subscription_activation')::text as resolved_table,
          to_regclass('public.os_subscription_activation')::text as public_table,
          has_schema_privilege(current_user, 'public', 'CREATE') as can_create_in_public,
          c.oid::regclass::text as relation,
          pg_get_userbyid(c.relowner) as owner_role,
          pg_has_role(current_user, c.relowner, 'USAGE') as owner_privileges_available,
          c.reltuples::bigint::text as estimated_rows,
          case when c.oid is not null then pg_total_relation_size(c.oid)::text end as total_bytes,
          coalesce((select jsonb_agg(jsonb_build_object(
            'name', a.attname, 'type', format_type(a.atttypid, a.atttypmod),
            'notNull', a.attnotnull, 'defaultExpression', pg_get_expr(d.adbin, d.adrelid)
          ) order by a.attnum)
          from pg_attribute a left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
          where a.attrelid=c.oid and a.attnum>0 and not a.attisdropped), '[]'::jsonb) as columns,
          coalesce((select jsonb_agg(jsonb_build_object(
            'name', conname, 'type', contype, 'definition', pg_get_constraintdef(oid)
          ) order by conname) from pg_constraint where conrelid=c.oid), '[]'::jsonb) as constraints,
          coalesce((select jsonb_agg(jsonb_build_object(
            'mode', locks.mode, 'granted', locks.granted, 'count', locks.lock_count
          ) order by locks.mode, locks.granted)
          from (select mode,granted,count(*)::integer as lock_count from pg_locks
            where relation=c.oid group by mode,granted) locks), '[]'::jsonb) as locks
        from (select to_regclass('public.os_subscription_activation') as oid) target
        left join pg_class c on c.oid=target.oid
      `;
      if (!record) throw new Error("CATALOG_RESULT_UNAVAILABLE");
      return record;
    });
    return {
      checkedAt,
      status: evidence.public_table ? "observed" as const : "not_initialized" as const,
      scope: "Activation table catalog metadata only. This is not migration approval, customer activity, or a live webhook result.",
      runtime: {
        role: text(evidence.runtime_role), schema: text(evidence.schema),
        resolvedTable: text(evidence.resolved_table), publicTable: text(evidence.public_table),
        canCreateInPublic: bool(evidence.can_create_in_public),
      },
      relation: evidence.relation ? {
        name: text(evidence.relation), ownerRole: text(evidence.owner_role),
        ownerPrivilegesAvailable: bool(evidence.owner_privileges_available),
        estimatedRows: integer(evidence.estimated_rows), totalBytes: integer(evidence.total_bytes),
      } : null,
      columns: rows(evidence.columns).map(column => ({name: text(column.name), type: text(column.type), notNull: bool(column.notNull), defaultExpression: text(column.defaultExpression)})),
      constraints: rows(evidence.constraints).map(constraint => ({name: text(constraint.name), type: text(constraint.type), definition: text(constraint.definition)})),
      locks: rows(evidence.locks).map(lock => ({mode: text(lock.mode), granted: bool(lock.granted), count: integer(lock.count)})),
    };
  } catch {
    // Provider/database errors can contain connection strings or query text.
    return {checkedAt, status: "unavailable" as const, scope: "Activation table catalog metadata could not be read. No readiness or empty-table claim is made."};
  }
}
