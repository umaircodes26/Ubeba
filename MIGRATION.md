# Wix to WordPress and WooCommerce

## Feasibility and implementation

The public site can move to WordPress and WooCommerce. Rebuild the Wix content pages as WordPress templates, style the WooCommerce retail flow to match this storefront, and bundle the Three.js and GSAP modules for the pages that use them. The initial migration should preserve the Wix site as the system of record until Ubeba approves a staging migration and cutover.

| Data | Proposed method | What to verify or retain |
| --- | --- | --- |
| Pages, recipes, policies and media | Recreate the pages in WordPress. Inventory the recipe posts using the public sitemap and the Wix Blog dashboard. Import or rebuild them from the approved source content and original media. | Preserve titles, dates, authorship, image descriptions, metadata and internal links. Retain useful Wix URLs or map them to 301 redirects. Audit images, embedded media and source rights. Wix page layouts need rebuilding. [WooCommerce migration guide](https://woocommerce.com/posts/woocommerce-wix-comparison-migration/) |
| Products | Export Wix product CSV and map the three published retail listings to a variable WooCommerce product with weight and stable variation SKUs. For a single-ingredient bundle, decide whether WooCommerce needs to share the stock of the 100 g base unit across the multi-pouch options. | Validate prices, stock, images, tax class, unit weights, units per bundle and shipping. Confirm the 1 kg retail format and price before making it purchasable. Retain legacy product identifiers for imported orders. [Wix product exports](https://support.wix.com/en/article/wix-stores-exporting-your-product-list) |
| Customers | Export Wix Contacts as the site owner. Import eligible customer records after deduplication and match them using stable IDs and email where appropriate. Invite migrated customers to set a new password. | Preserve consent evidence and suppression lists where available. Review contact roles and data minimisation with the business. Keep CSVs out of the website and source folder. [Wix contact export](https://support.wix.com/en/article/wix-contacts-exporting-your-contacts) [WooCommerce migration guide](https://woocommerce.com/document/how-to-migrate-from-wix-to-woocommerce/) |
| Historical orders | Export Wix orders with line items and use the Wix to Woo extension or a mapped import on staging. Create WooCommerce products and customers first. Store the original Wix order ID as a reference. | Match gross, net, VAT, delivery, discounts, refunds and order counts for a sample and in aggregate. Map guest customers, statuses and timestamps. Suppress customer notifications, fulfillment and stock adjustments during historical import. Make repeat imports idempotent using the legacy order key. [Wix order export](https://support.wix.com/en/article/exporting-orders-3126323) [WooCommerce Wix migration extension](https://woocommerce.com/document/migrate-import-wix/) |
| Invoices and credits | Inventory what Wix and the accounting system actually generated. Export approved invoice and credit-note PDFs or continue serving copies from the existing archive. Store private references on the matching WooCommerce orders where needed. | Preserve the original invoice numbers, dates, VAT figures and correction history. Test whether the chosen invoicing extension can attach historical PDFs. Agree how numbering continues for new sales with Ubeba’s accountant. |
| Payment records | Export settlement and transaction reports from Wix and each payment processor. Link the provider’s reference and payment status to migrated order records for reconciliation. Keep retention and access controls on the archive. | Reconcile fees, chargebacks, refunds, payout dates and balances in the processor or accounting system. Refund historical sales through the appropriate processor workflow. Reconnect gateways for new orders. Any saved payment-token transfer depends on written confirmation from both providers. [Wix payment reports](https://support.wix.com/en/article/accessing-your-wix-payments-dashboard) [Wix settlement report](https://support.wix.com/en/article/viewing-your-wix-payments-settlement-report) |
| Gift cards and trade accounts | Inventory outstanding gift-card balances, expiry and transaction history. Agree a redemption or reissue plan with the business. Choose a WooCommerce gift-card extension and a wholesale extension or server-side trade workflow that supports approval and quantity tiers. | Preserve outstanding gift-card liabilities. Import approved trade roles after checking eligibility. Confirm pricing, tax display, minimum quantities, invoice terms and first-order trial eligibility. |

## Frontend integration

Render the public pages in a bespoke theme or blocks and use WooCommerce’s supported cart, checkout and account for production. Reuse the visual components and replace the browser demo adapter in `src/store.js` with WooCommerce session and order handling. For custom cart surfaces, use the customer-scoped Store API with the documented session, nonce or Cart Token handling. Resolve item entitlements, availability, prices, delivery, taxes and approvals on the server. Use the payment gateway’s hosted or integrated WooCommerce checkout. Replace the sample contact form with an approved submission workflow. [WooCommerce Store API](https://developer.woocommerce.com/docs/apis/store-api/) [WooCommerce checkout endpoint](https://developer.woocommerce.com/docs/apis/store-api/resources-endpoints/checkout/)

## Additional costs

These are budget categories for scoping, with no supplier quotes. Ask for a one-off estimate and an annual operating estimate after inspecting sample exports.

- **Hosting and operations.** WordPress hosting, backups, staging, monitoring, mail delivery and maintenance.
- **Build and content.** Theme work, integration of animation assets, edits to the source content, accessibility, SEO and redirect testing.
- **Commerce extensions.** Possible annual licences for customer and order import, gift cards, wholesale approval and pricing, PDF invoices, shipping and accounting. Check overlap between plugins and whether seats cover staging.
- **Reconciliation and archives.** Data cleanup, deduplication, SKU and legacy-order mapping, invoice archiving, payment reconciliation and resolution of incomplete records. Costs depend on record counts, export completeness and the number of sales channels.
- **Processor and cutover expenses.** Gateway fees, messaging or reissue costs, and an overlap period for Wix and WordPress hosting while transactions and returns settle.

## Staging and cutover

1. Confirm the catalog and outstanding balances. Resolve the inconsistent VAT numbers in the Wix footer and policies with Ubeba.
2. Have the site owner provide minimal sample exports through an approved private channel. Build import mappings on staging and record source row counts.
3. Rehearse import, refunds, historical invoice access, gateway sandbox checkout, gift cards, order emails, trade permissions, redirects and rollback. Reconcile sampled orders and per-currency totals with the ledger.
4. After approval, agree a cutover window and a change freeze for the final export. Import the delta, enable the production gateway and verify orders and customer access before sending launch messages.
5. Retain access to the agreed private archives, with documented owners for historical refunds, chargebacks and invoice requests.

