# Supplied image-to-row mapping

This is the companion map for [`seed-images.sql`](seed-images.sql). The SQL contains only idempotent `UPDATE`s against existing `public.properties`, `public.engineers`, and `public.engineer_projects` rows. It does not insert or delete records and was **not executed**. IDs missing from the database are skipped.

## Photo selection

- Houses use 22 exterior/interior property photos: `property-01.webp`–`property-11.webp`, `property-13.webp`–`property-16.webp`, `property-19.webp`–`property-23.webp`, and `property-25.webp`–`property-26.webp`. `property-17.webp` and `property-18.webp` are floor plans and are excluded from listing hero photos.
- Apartments use the two apartment-appropriate images, `property-12.webp` and `property-24.webp`, in alternating order; both appear in each apartment gallery.
- Offices use user-supplied photos `office-01.webp`–`office-22.webp`. The 25-row demo cycles back to `office-01`–`office-03` after its 22 distinct photos, avoiding adjacent duplicate assignments.
- Nineteen distinct engineer portraits are assigned to gender-matched demo profiles (six women’s portraits and thirteen men’s portraits). The other eleven profiles retain the placeholder value, which the UI renders as initials.
- Seeded commercial project rows use office photos; residential and water/plumbing projects use house photos. Portrait assignments are never shared between engineers.

## Property rows

| Existing row ID | Image path(s) |
|---|---|
| `hova-001` | `/images/properties/property-01.webp` |
| `hova-002` | `/images/properties/property-02.webp` |
| `hova-003` | `/images/properties/property-03.webp` |
| `hova-004` | `/images/properties/property-04.webp` |
| `hova-005` | `/images/properties/property-05.webp` |
| `hova-006` | `/images/properties/property-06.webp` |
| `hova-007` | `/images/properties/property-07.webp` |
| `hova-008` | `/images/properties/property-08.webp` |
| `hova-009` | `/images/properties/property-09.webp` |
| `hova-010` | `/images/properties/property-10.webp` |
| `hova-011` | `/images/properties/property-11.webp` |
| `hova-012` | `/images/properties/property-13.webp` |
| `hova-013` | `/images/properties/property-14.webp` |
| `hova-014` | `/images/properties/property-15.webp` |
| `hova-015` | `/images/properties/property-16.webp` |
| `hova-016` | `/images/properties/property-19.webp` |
| `hova-017` | `/images/properties/property-20.webp` |
| `hova-018` | `/images/properties/property-21.webp` |
| `hova-019` | `/images/properties/property-22.webp` |
| `hova-020` | `/images/properties/property-23.webp` |
| `hova-021` | `/images/properties/property-25.webp` |
| `hova-022` | `/images/properties/property-26.webp` |
| `hova-023` | `/images/properties/property-01.webp` |
| `hova-024` | `/images/properties/property-02.webp` |
| `hova-025` | `/images/properties/property-03.webp` |
| `hova-a01` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-a02` | `/images/properties/property-24.webp` · `/images/properties/property-12.webp` |
| `hova-a03` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-o01` | `/images/office/office-01.webp` |
| `hova-o02` | `/images/office/office-02.webp` |
| `hova-s01` | `/images/properties/property-01.webp` |
| `hova-s02` | `/images/properties/property-02.webp` |
| `hova-s03` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-s04` | `/images/properties/property-24.webp` · `/images/properties/property-12.webp` |
| `hova-s05` | `/images/office/office-05.webp` |
| `hova-s06` | `/images/office/office-06.webp` |
| `hova-sale-001` | `/images/properties/property-01.webp` |
| `hova-sale-002` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-sale-003` | `/images/properties/property-02.webp` |
| `hova-sale-004` | `/images/properties/property-24.webp` · `/images/properties/property-12.webp` |
| `hova-sale-005` | `/images/properties/property-03.webp` |
| `hova-sale-006` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-sale-007` | `/images/properties/property-04.webp` |
| `hova-sale-008` | `/images/properties/property-24.webp` · `/images/properties/property-12.webp` |
| `hova-sale-009` | `/images/properties/property-05.webp` |
| `hova-sale-010` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-sale-011` | `/images/properties/property-06.webp` |
| `hova-sale-012` | `/images/properties/property-24.webp` · `/images/properties/property-12.webp` |
| `hova-sale-013` | `/images/properties/property-07.webp` |
| `hova-sale-014` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-sale-015` | `/images/properties/property-08.webp` |
| `hova-sale-016` | `/images/properties/property-24.webp` · `/images/properties/property-12.webp` |
| `hova-sale-017` | `/images/properties/property-09.webp` |
| `hova-sale-018` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-sale-019` | `/images/properties/property-10.webp` |
| `hova-sale-020` | `/images/properties/property-24.webp` · `/images/properties/property-12.webp` |
| `hova-sale-021` | `/images/properties/property-11.webp` |
| `hova-sale-022` | `/images/properties/property-12.webp` · `/images/properties/property-24.webp` |
| `hova-sale-023` | `/images/properties/property-13.webp` |
| `hova-sale-024` | `/images/properties/property-24.webp` · `/images/properties/property-12.webp` |
| `hova-sale-025` | `/images/properties/property-14.webp` |
| `hova-office-001` | `/images/office/office-01.webp` |
| `hova-office-002` | `/images/office/office-02.webp` |
| `hova-office-003` | `/images/office/office-03.webp` |
| `hova-office-004` | `/images/office/office-04.webp` |
| `hova-office-005` | `/images/office/office-05.webp` |
| `hova-office-006` | `/images/office/office-06.webp` |
| `hova-office-007` | `/images/office/office-07.webp` |
| `hova-office-008` | `/images/office/office-08.webp` |
| `hova-office-009` | `/images/office/office-09.webp` |
| `hova-office-010` | `/images/office/office-10.webp` |
| `hova-office-011` | `/images/office/office-11.webp` |
| `hova-office-012` | `/images/office/office-12.webp` |
| `hova-office-013` | `/images/office/office-13.webp` |
| `hova-office-014` | `/images/office/office-14.webp` |
| `hova-office-015` | `/images/office/office-15.webp` |
| `hova-office-016` | `/images/office/office-16.webp` |
| `hova-office-017` | `/images/office/office-17.webp` |
| `hova-office-018` | `/images/office/office-18.webp` |
| `hova-office-019` | `/images/office/office-19.webp` |
| `hova-office-020` | `/images/office/office-20.webp` |
| `hova-office-021` | `/images/office/office-21.webp` |
| `hova-office-022` | `/images/office/office-22.webp` |
| `hova-office-023` | `/images/office/office-01.webp` |
| `hova-office-024` | `/images/office/office-02.webp` |
| `hova-office-025` | `/images/office/office-03.webp` |

## Engineer portraits

| Engineer row ID | Photo path |
|---|---|
| `eng-001` | `/images/engineers/engineer-02.webp` |
| `eng-002` | `/images/engineers/engineer-01.webp` |
| `eng-003` | `/images/engineers/engineer-07.webp` |
| `eng-004` | `/images/engineers/engineer-03.webp` |
| `eng-005` | `/images/engineers/engineer-09.webp` |
| `eng-006` | `/images/engineers/engineer-04.webp` |
| `eng-007` | `/images/engineers/engineer-11.webp` |
| `eng-008` | `/images/engineers/engineer-05.webp` |
| `eng-009` | `/images/engineers/engineer-12.webp` |
| `eng-010` | `/images/engineers/engineer-06.webp` |
| `eng-011` | `/images/engineers/engineer-08.webp` |
| `eng-012` | `/images/engineers/engineer-19.webp` |
| `eng-013` | `/images/engineers/engineer-10.webp` |
| `eng-015` | `/images/engineers/engineer-13.webp` |
| `eng-017` | `/images/engineers/engineer-14.webp` |
| `eng-020` | `/images/engineers/engineer-15.webp` |
| `eng-022` | `/images/engineers/engineer-16.webp` |
| `eng-024` | `/images/engineers/engineer-17.webp` |
| `eng-026` | `/images/engineers/engineer-18.webp` |

## Engineer project galleries

| Project row ID | Gallery image |
|---|---|
| `eng-001-p1` | `/images/properties/property-01.webp` |
| `eng-001-p2` | `/images/properties/property-02.webp` |
| `eng-002-p1` | `/images/office/office-03.webp` |
| `eng-002-p2` | `/images/office/office-04.webp` |
| `eng-003-p1` | `/images/properties/property-05.webp` |
| `eng-003-p2` | `/images/properties/property-06.webp` |
| `eng-004-p1` | `/images/office/office-07.webp` |
| `eng-004-p2` | `/images/office/office-08.webp` |
| `eng-005-p1` | `/images/properties/property-09.webp` |
| `eng-005-p2` | `/images/properties/property-10.webp` |
| `eng-006-p1` | `/images/office/office-11.webp` |
| `eng-006-p2` | `/images/office/office-12.webp` |
| `eng-007-p1` | `/images/properties/property-14.webp` |
| `eng-007-p2` | `/images/properties/property-15.webp` |
| `eng-008-p1` | `/images/office/office-15.webp` |
| `eng-008-p2` | `/images/office/office-16.webp` |
| `eng-009-p1` | `/images/properties/property-20.webp` |
| `eng-009-p2` | `/images/properties/property-21.webp` |
| `eng-010-p1` | `/images/properties/property-22.webp` |
| `eng-010-p2` | `/images/properties/property-23.webp` |
| `eng-011-p1` | `/images/properties/property-25.webp` |
| `eng-011-p2` | `/images/properties/property-26.webp` |
| `eng-012-p1` | `/images/office/office-01.webp` |
| `eng-012-p2` | `/images/office/office-02.webp` |
| `eng-013-p1` | `/images/properties/property-03.webp` |
| `eng-013-p2` | `/images/properties/property-04.webp` |
| `eng-014-p1` | `/images/office/office-05.webp` |
| `eng-014-p2` | `/images/office/office-06.webp` |
| `eng-015-p1` | `/images/properties/property-07.webp` |
| `eng-015-p2` | `/images/properties/property-08.webp` |
| `eng-016-p1` | `/images/office/office-09.webp` |
| `eng-016-p2` | `/images/office/office-10.webp` |
| `eng-017-p1` | `/images/properties/property-11.webp` |
| `eng-017-p2` | `/images/properties/property-13.webp` |
| `eng-018-p1` | `/images/office/office-13.webp` |
| `eng-018-p2` | `/images/office/office-14.webp` |
| `eng-019-p1` | `/images/properties/property-16.webp` |
| `eng-019-p2` | `/images/properties/property-19.webp` |
| `eng-020-p1` | `/images/properties/property-20.webp` |
| `eng-020-p2` | `/images/properties/property-21.webp` |
| `eng-021-p1` | `/images/properties/property-22.webp` |
| `eng-021-p2` | `/images/properties/property-23.webp` |
| `eng-022-p1` | `/images/office/office-21.webp` |
| `eng-022-p2` | `/images/office/office-22.webp` |
| `eng-023-p1` | `/images/properties/property-01.webp` |
| `eng-023-p2` | `/images/properties/property-02.webp` |
| `eng-024-p1` | `/images/office/office-03.webp` |
| `eng-024-p2` | `/images/office/office-04.webp` |
| `eng-025-p1` | `/images/properties/property-05.webp` |
| `eng-025-p2` | `/images/properties/property-06.webp` |
| `eng-026-p1` | `/images/office/office-07.webp` |
| `eng-026-p2` | `/images/office/office-08.webp` |
| `eng-027-p1` | `/images/properties/property-09.webp` |
| `eng-027-p2` | `/images/properties/property-10.webp` |
| `eng-028-p1` | `/images/office/office-11.webp` |
| `eng-028-p2` | `/images/office/office-12.webp` |
| `eng-029-p1` | `/images/properties/property-14.webp` |
| `eng-029-p2` | `/images/properties/property-15.webp` |
| `eng-030-p1` | `/images/properties/property-16.webp` |
| `eng-030-p2` | `/images/properties/property-19.webp` |

## Profiles without portrait assignments

eng-014, eng-016, eng-018, eng-019, eng-021, eng-023, eng-025, eng-027, eng-028, eng-029, and eng-030 keep the current placeholder path and render initials.
