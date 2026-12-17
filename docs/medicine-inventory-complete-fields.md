# Medicine inventory data fields

The ERP medicine inventory preserves the source list without inventing missing values.

- `purpose`: medicine purpose/indication, only when supplied or confirmed.
- `pack_size_or_form`: strength, formulation, pack or bottle size (for example 100 mg capsule, 30 ml vial).
- `quantity_as_recorded`: quantity and unit as recorded in the source, including partial remaining stock; blank means not counted/unspecified.
- `expiry_mm_yyyy`: source expiry in MM/YYYY; blank means expiry was not provided.
- `stock_status`: In stock, Out of stock, or Unknown; distinct from numeric stock counts.
- `notes`: source notes, partial-stock clarifications, or follow-up needed.

Inventory import updates existing medicine rows by their established IDs; it does not create duplicates. Confirm uncertain quantities and expiry details at physical stock check. Entries expiring in 12/2026 should be reviewed before use.
