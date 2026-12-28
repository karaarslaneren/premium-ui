# Sector: manufacturers and industrial suppliers

For machine builders, pumps, generators, fasteners, cable, moulds, packaging: companies that sell to
other companies. A **map of the neighbours** for `direction-finding.md` §1, never a look to copy.

Source: the home pages of 19 manufacturers read by a script at 1440 × 900 on 28 Dec 2026 (12 in
Turkey, 7 abroad). Names are left out on purpose. Home pages only: catalogues, product pages and
dealer areas were not studied, and pictures were not judged. *(judgement)* marks advice.

## 1. The category's default look

| On the home page | How many of 19 |
| --- | --- |
| Counters: years, countries, employees, m² | 15 |
| A headline any factory could use ("innovative", "leader", "future", "your best choice") | 11 |
| Search | 12 |
| Service or spare parts mentioned | 12 |
| Phone number that can be tapped | 10 |
| One measurement of a product (kW, mm, bar, ton) anywhere | 6 (on the first screen: **1**) |
| A visible way to ask for a quote | **1** |
| WhatsApp | 1 |

The visitor came with a number (Ø 40 mm, 250 kVA, 3 m sheet, 12 bar) and finds the founder's.

## 2. Who comes, and with what *(judgement)*

| Visitor | Wants |
| --- | --- |
| Engineer or buyer | does it fit my number, drawing or CAD file, delivery time, price range |
| Maintenance, machine stopped | the spare part from the type plate, a phone that answers now |
| Dealer abroad | certificates, languages, one contact with a name |
| Job seeker, bank, press | the company page |

The default home page serves the last row.

## 3. Ways to stand apart

- **Let them enter their number on the first screen.** Two or three inputs, and what is left is the
  answer: "3 metre, 6 mm sacı 147 tonla bükersiniz. 9 modelden 5 tanesi büküyor" (`interaction.md`
  §2). Tried as a first screen: headline, section drawing and table all follow the two inputs.
  Models that don't fit stay in the table with the reason ("boyu kısa", "gücü az"): the next question
  is always "how close is it?". Print what the sum assumes (material, method, safety margin), and
  let an engineer of the company sign the formula before it goes live.
- **The drawing is the picture:** a section or dimensioned view that changes with the model
  (`drawing.md`, `hatch` and `dim`). No competitor's stock photo of blue sparks can do that.
- **The table is the catalogue:** real rows with units, sortable, comparable, with a link per row
  (`assets/table.js`); PDF beside it, never instead of it.
- **"Makine durdu" as its own door** in the header: photo of the type plate (`assets/upload.js`), the
  part, the stock, who drives out from where.
- **Prove one thing the trade respects:** the tolerance and how it is measured, hours of the test
  run, the load it broke at, the oldest machine still working, with its serial number.
- A carrier from the product (`direction-finding.md` §2a): true scale beside a person, the route
  of one part through the hall, tonnes per hour while you read, the exploded view.
- Counters only if they answer something: "11 ülkede yedek parça deposu", not "64 yıl".

## 4. Quote request

Ask for what the first call would ask: application, the deciding number, quantity, date, a file.
No login, no "konu". Say who answers and by when, and keep the product they came from in the form.
Company fields: `assets/tr-fields.js` (vergi no, telefon).

## 5. Raw nouns

tip plakası, kumpas, talaş, kalıp, sac, bobin, rulman, conta, civata, torna, tolerans, teknik resim,
test tezgâhı, palet, forklift, vardiya, bakım defteri, seri no, sevk irsaliyesi, yağ, etiket.

## 6. Before launch

- Units, decimals and standards right in every language: "1.250 kg" and "1,250 kg" are not the same.
- Every model has its own address, drawing and date; discontinued ones stay, with their successor.
- Certificates with number and expiry, as files that open.
- It works on a phone in the hall, with one hand and bad reception.
