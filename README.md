# Merge conflict challenge (NestJS)

A small NestJS **Orders API**. Two developers changed the same code at the same time, and now their work no longer merges. Your job is to merge it by hand, keep **both** developers' work, and open a pull request.

Time box: about **20 minutes**.

## The story

Both developers started from the same commit on `main`.

**Developer A** worked straight on `main` and merged three changes:

1. `chore: format code with prettier` — ran Prettier on files that had been committed unformatted, and added a CI check for formatting.
2. `refactor(orders): public methods first, private helpers last` — moved a helper function to the bottom of `OrdersService`. Nothing inside it changed, only its position in the file.
3. `feat(orders): add 18% GST to order totals` — `calculateTotal` now takes a tax rate.

**Developer B** worked on the branch `feature/coupon-codes` and opened a pull request into `main`:

1. `feat(orders): support coupon codes` — `calculateTotal` now takes an optional coupon code.
2. `feat(orders): cap quantity per SKU at 100` — a new rule in the item validation.

GitHub now says the pull request **has conflicts that must be resolved**. That pull request is your starting point.

## What the merged code must do

The product rules after both features are in:

| Rule | Example |
|---|---|
| Subtotal = sum of `price x quantity` | 2 x 10 + 1 x 80 = **100** |
| A coupon is applied to the subtotal **first** | `SAVE10` = 10% off, `FLAT20` = 20 off (never below 0) |
| GST (18%) is charged on the amount **after** the coupon | |
| An unknown coupon code is rejected (400 Bad Request) | |
| A SKU may appear only once per order, at most 100 units | |
| The total is rounded to 2 decimals | |

Worked examples, for the 100 subtotal above:

| Coupon | After coupon | GST 18% | **Total** |
|---|---|---|---|
| none | 100 | 18 | **118** |
| `SAVE10` | 90 | 16.2 | **106.2** |
| `FLAT20` | 80 | 14.4 | **94.4** |

The final signature of the shared function is:

```ts
calculateTotal(items: OrderItem[], taxRate: number, couponCode?: string): number
```

## Your task

1. Clone the repo and install:
   ```bash
   git clone https://github.com/kevit-shrut-sureja/nestjs-merge-conflict-challenge.git
   cd nestjs-merge-conflict-challenge
   npm ci
   ```
2. Make your own branch from Developer B's branch:
   ```bash
   git fetch origin
   git switch -c resolve/<your-name> origin/feature/coupon-codes
   ```
3. Bring in `main`:
   ```bash
   git merge origin/main
   ```
   Git stops and lists the conflicted files.
4. Resolve every conflict. Keep both developers' work; do not just pick one side.
5. Check your result. All three must pass:
   ```bash
   npm run check     # prettier check + TypeScript build + unit tests
   ```
6. Add one unit test that proves the coupon is applied **before** GST (see the worked examples).
7. Commit the merge, push, and open a pull request **into `main`**:
   ```bash
   git push -u origin resolve/<your-name>
   gh pr create --base main --title "Resolve conflicts: coupon codes + GST (<your-name>)"
   ```
   In the PR description, write one line per conflict saying what you kept and why.

Do **not** merge your PR, and do not push to `main` or `feature/coupon-codes`.

## Hints

- Git marks each conflict like this:
  ```
  <<<<<<< HEAD
  your branch's version (Developer B)
  =======
  the incoming version from main (Developer A)
  >>>>>>> origin/main
  ```
  Run `git config merge.conflictStyle zdiff3` before merging to also see the original code (`||||||| base`). It makes it much easier to tell what each side changed.
- `git status` lists the files still conflicted. `git diff` shows what is left.
- Read the commits behind each side: `git log --oneline --graph --all`, then `git show <commit>`.
- Not every problem shows up as a conflict marker. A file that merged "cleanly" can still be wrong. That is what `npm run check` is for.
- Some conflicts are only about formatting. You can resolve the content first and then run `npm run format`.
- If you get lost: `git merge --abort` and start again.

## Running the API (optional)

```bash
npm start
curl -s localhost:3000/orders -H 'content-type: application/json' \
  -d '{"customerName":"Asha","couponCode":"FLAT20","items":[{"sku":"PEN","quantity":2,"price":10},{"sku":"BOOK","quantity":1,"price":80}]}'
```
