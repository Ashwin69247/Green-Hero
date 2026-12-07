# Green Hero — Role Login & Navigation Prototype

This package extends the Green Hero homepage while preserving its existing section order and visual structure.

## Start here
- `index.html` — public Green Hero homepage, with a **Portal login** menu for Customer, Food Partner, Admin and Founder.
- `customer-login.html` — customer sign-in page.
- `partner-login.html` — food partner sign-in page.
- `admin-login.html` — admin sign-in page.
- `founder-login.html` — founder sign-in page.
- `portal.html` — shared role workspace shell. The role is selected by the login page and the correct role-specific navigation is displayed.

## Supporting files
- `styles.css` — original homepage styling plus matching login/workspace styles.
- `script.js` — homepage navigation and sample listing filters.
- `login.js` — demo login form validation, password visibility toggle and role routing.
- `portal.js` — role-specific workspace navigation scaffold.

## Run locally
1. Extract the ZIP to a folder.
2. Open `index.html` in a modern browser.
3. Select **Portal login** and choose a role.
4. Enter any valid-looking email and a password of at least four characters to open that role's workspace preview.

## Prototype limitations
- There is no backend, database, real authentication, password recovery or role-based security. The login forms only validate inputs for demonstration and route to a preview workspace.
- Dashboard navigation items are scaffolds for screens to be built later. They currently display a notice rather than performing real operations.
- Public homepage bundle names, outlet labels and prices are illustrative, not live offers.
- Food photographs use remote Unsplash image URLs and require an internet connection.
- Do not use real passwords or personal information in this prototype.

## How to run
Open `index.html` in a browser (or right-click it in VS Code → **Open with Live Server**). Use **Portal login** and pick a role.
Sign in with any valid email and a password of 4+ characters — there are no real accounts.

## Shared sample data (`data.js`)
All workspaces read and write one set of sample data, saved in the browser (localStorage), so a change in one role shows in the others.
For example: approve a payment as admin → the partner can then verify that order's pickup code.
- **Reset sample data** (bottom of the Partner or Admin Overview) restores the starting data.
- The data also resets itself each new day, because the sample dates are relative to today.

## Pages and functional requirements
### Food partner (signed in as Roti Lane Bakery)
| Menu item | Requirement |
|---|---|
| Login page + Log out | FP1 |
| Create surplus listing (goes to admin for approval) | FP2, FP3, FP4, FP5, FP10 |
| Manage listings, Listing history | FP6 |
| Sales & payouts | FP7 |
| Verify pickup code | FP8 |
| Donation consent | FP9 |

### Admin
| Menu item | Requirement |
|---|---|
| Partners & outlets | AD1 |
| Review listings | AD2 |
| Customer orders (incl. lucky draw flag) | AD3, SYS6 |
| Payment verification | AD4 |
| Delivery arrangements | AD5 |
| Promotion codes (incl. "applies to" fulfilment method) | AD6, SYS5 |
| Commission rates | AD7 |
| Partner settlements | AD8 |
| Unsold food & donations | AD9, AD10 |
| Reports (CSV download / print) | AD11 |

### Founder
| Menu item | Requirement |
|---|---|
| Overview (dashboard) | FO1 |
| Food rescued | FO2 |
| Partner & outlet sales | FO3 |
| Unsold food & donations | FO4 |

System rules built in: listings close when the selling period ends (SYS4); cancelled orders and rejected payments return stock to the listing (SYS3).

### Sample pickup codes (partner → Verify pickup code)
GH-7K2P valid at Bangsar · GH-3M9Q already collected · GH-5T4X belongs to SS2 outlet · GH-8B1D payment not verified until admin verifies ORD-20438 (amount RM 36.00).

## For the customer pages
`data.js` already has what the customer screens need: `GreenHeroData.state.listings` (show only `status(l) === 'Open'`), `checkPromo(code, subtotal, fulfilment)` for SYS5, `luckyDraw(order)` for SYS6, and `save()` after changing data. Add a `customer.js` built like `partner.js`, and load it in `portal.html` after `data.js`.

## Files
- `index.html`, `*-login.html`, `styles.css`, `script.js` — homepage and login pages
- `login.js` — demo login for all four roles
- `portal.html`, `portal.js` — shared workspace shell and menus
- `data.js` — shared sample data and business rules
- `partner.js`, `admin.js`, `founder.js` — each role's pages
- `workspace.css` — styles for all workspace pages (uses only the palette colours in `styles.css`)
