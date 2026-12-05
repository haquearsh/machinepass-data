# MachinePass equipment value estimate (bottom-up, from the inventory)

Generated December 5, 2026 (Pacific time) from the locked MachinePass inventory, built December 4, 2026. The inventory holds 8,000+ machines at 300+ institutions. Estimated replacement value is **$1B+ in machines**. This note reports class-level and dataset-level aggregates only. It does not include row-level values, contacts, or internal rate amounts.

## Result

**Headline: $1B+ in machines.** Replacement value (new, list or typical purchase price, USD) of the inventoried machines that could be matched to a priced instrument class is about $1B to $3B, mid about $1.9B. About 60% of machine rows could be priced this way.

| Case | All priced rows | Only classes where every price point is from a public source | University / academic medical rows only |
|---|---|---|---|
| Low | **$1.08B** | $0.63B | $1.03B |
| Mid | **$1.90B** | $1.09B | $1.81B |
| High | **$2.99B** | $1.66B | $2.84B |

Most valued rows are in fully cited classes; the rest are in classes where at least one price point is an analyst choice. Unpriced rows get **no value**, so the totals are a floor for the whole inventory, not a full count.

**What I would say publicly:** "$1B+ in machines" (replacement value, low case, across the machines we have inventoried). Both the low case (about $1.1B) and the mid case using only fully cited classes (about $1.1B) support that. The range (about $1B to $3B, mid about $1.9B) belongs in this method note, not in everyday headlines.

## Method (short)

1. **Classify** each machine row into one of 59 instrument classes with transparent regex rules over `machine_type`, then `make_model` (rules and order are in `value_estimate.py`, table `SPECIFIC`). A more specific make/model hit (for example a Krios or an Orbitrap Exploris) upgrades a generic type. Rows that list three or more different instrument types in `machine_type` are valued as ONE unit of the cheapest class listed.
2. **Price** each class with a low / mid / high per-unit price from public sources (table below; every class has the URLs it rests on). Sources are purchase records (federal, university board approvals, UK/EU tenders), vendor list prices (for example Illumina list prices via CAP TODAY, Government Scientific Source list prices), and buyer guides that cite those. Where a class had one data point only, low = mid = high. Where a source gave no endpoint, the endpoint is an analyst choice and the class is marked `partial`.
3. **Count** one unit per row. A row is one machine entry. 153 priced rows list two or more models in `make_model` and are NOT multiplied, which is conservative.
4. **Sum.** Low, mid and high are the sums of the class prices. No depreciation, no installation or service, no facility buildout (Titan Krios projects run $8-10M including renovation; I use the instrument price only).
5. **Do not value** non-instruments (software, staff time, vessels, simulators), multi-instrument summary rows, generic types with no model ("shared instrument", "core tool"), and types where I found no public purchase price (for example ellipsometers, dicing saws, nanoindenters, rheometers, qPCR, liquid handlers, micro-CT, TOF-SIMS).

## Coverage notes

| Not valued | Rows | Why |
|---|---|---|
| No price class matched | 2,403 | Mostly generic types ("nanofabrication tool", "shared instrument", "core tool", "instrument"), plus small or unusual tools |
| Known type, no public purchase price found | 939 | Ellipsometers, dicing saws, nanoindenters, DSC/TGA, qPCR, liquid handlers, micro-CT, EPR, etc.; I found facility rate sheets but not purchase prices |
| Non-instrument | 281 | Software, staff time, vessels, workstations, simulators |
| Generic type, no make/model | 176 | Blank or "shared instrument"-style rows |
| Multi-instrument summary | 91 | One row describes a whole core or many instruments |

**Illustration of what is left out:** if the roughly 3,300 rows with a known type or no class were priced at the 25th percentile of valued rows ($25K), they would add about $84M (about 4%). Priced at the median valued row ($200K) they would add about $670M, but those rows are mostly small tools and generic labels, so I do not expect that. Treat the headline as a floor.

## Where the money is

| Class | Rows | Unit low / mid / high | Class total (mid) | Share of mid total |
|---|---|---|---|---|
| Transmission electron microscope (120-200 kV) | 275 | $410K / $700K / $1.00M | $192M | 10% |
| Multiphoton / super-resolution / light-sheet | 194 | $500K / $750K / $1.00M | $146M | 8% |
| Confocal microscope | 335 | $200K / $400K / $600K | $134M | 7% |
| Cryo-TEM 300 kV (Titan Krios class) | 18 | $5.00M / $6.90M / $8.00M | $124M | 7% |
| FIB-SEM / dual beam | 143 | $400K / $800K / $1.30M | $114M | 6% |
| RIE / ICP-RIE / DRIE etch | 282 | $200K / $380K / $510K | $107M | 6% |
| Cryo-TEM 200 kV (Glacios / Talos Arctica class) and unspecified cryo-EM | 43 | $1.80M / $2.40M / $3.40M | $103M | 5% |
| Flow cytometry cell sorter | 187 | $282K / $450K / $650K | $84M | 4% |
| Mass spectrometer, type not specified (incl. MALDI) | 175 | $180K / $400K / $750K | $70M | 4% |
| High-resolution MS (Orbitrap, Exploris, FT-ICR, timsTOF, Astral) | 99 | $380K / $650K / $1.20M | $64M | 3% |
| NMR 300-500 MHz (and unspecified) | 127 | $300K / $450K / $600K | $57M | 3% |
| Flow cytometer analyzer | 319 | $80K / $170K / $350K | $54M | 3% |
| E-beam lithography system | 79 | $400K / $685K / $1.50M | $54M | 3% |
| Field-emission SEM (floor standing) | 132 | $250K / $400K / $655K | $53M | 3% |
| SEM, type not specified | 182 | $100K / $250K / $450K | $46M | 2% |

About two thirds of the mid total sits in 12 classes (TEM, confocal and advanced optical, cryo-EM, FIB-SEM, etch tools, cell sorters, mass spectrometers, NMR). A small number of Krios-class cryo-TEMs (18 rows at about $6.9M each) is about 6.5% by itself.

By institution type (low / mid / high, priced rows):

| Type | Rows | Low | Mid | High |
|---|---|---|---|---|
| university_or_academic_medical (HERD) | 5,658 | $1,031M | $1,807M | $2,842M |
| other_org | 80 | $21M | $34M | $50M |
| makerspace_or_shop | 255 | $11M | $24M | $43M |
| college_core | 88 | $12M | $21M | $34M |
| mep_or_manufacturing_network | 81 | $3M | $6M | $12M |
| cancer_center_or_federal_lab | 13 | $4M | $6M | $9M |
| public_library | 50 | $0M | $1M | $1M |

## Quality checks

- I hand-read about 215 randomly drawn priced rows across three passes and fixed the rule errors I found (for example `ultima` matching Ultimaker, `a1` matching Symphony A1, `s-####` matching an ion chromatograph, bundle rows priced as the most expensive item, a TEM teaching simulator). In the last 70-row pass about 3 rows were wrong or borderline, so I estimate about 95% of priced rows are in a sensible class. The class unit prices matter more than the rule errors.
- Sanity check against grants: NSF MRI requests run $100K to $4M (https://www.nsf.gov/funding/opportunities/mri-major-research-instrumentation-program/nsf27-500/solicitation); the average priced row here is about $305K and the median $200K, inside that band. NIH's high-end instrument program caps awards at $2M (via https://www.cryoemservices.com/guides/cryo-em-pricing-guide).
- Dataset accuracy (separate check): a 1,500-field verification of 150 rows from the top-100 research universities found 96.4% of fields corroborated. Machine type and make/model were 95% and 98% corroborated.

## Caveats to keep

- **Replacement value is not idle capacity and is not market value.** It is what the machines would cost to buy new at typical public prices. It says how much equipment is in the inventory, not how much is unused.
- **Prices are secondary-sourced.** They came from web searches on Dec 5, 2026: buyer guides, vendor listings and public purchase records. Some guides are vendor-written, and at least one was labeled AI-assisted. They are not quotes. Before citing any number beyond "$1B+ in machines", spot-check the top 12 classes (they are 66% of the total).
- Foreign-currency sources (UK and EU tenders for Glacios and TEM, a Chinese procurement record for the high-pressure freezer) were converted at rough rates (about 1.28 USD/GBP, 1.08 USD/EUR) and are marked `partial`.
- Some rows may be the same physical machine listed by two facilities, or decommissioned machines. The build already merges obvious duplicates (`merged_duplicates` column), nothing more.
- Rows are not weighted by number of units: a row that says "six printers" counts once.

## The old $1.9B figure is a different number

The $1.9B on the live site was a top-down estimate of campus equipment **underused for fixable reasons** (NSF HERD $25.9B of capitalized equipment over 10 years x 25% underused x 30% fixable). It is not a measurement of the inventory. This bottom-up number lands in the same order of magnitude for the replacement value of the inventory by coincidence; they answer different questions. If you want an "underused" number from the bottom up, apply the same two assumptions to the mid value: $1.90B x 25% x 30% is about $0.14B in purchase value, but both assumptions are borrowed, so I would not headline it. The live About page still carries the $1.9B underuse claim; that is a separate decision.

## Useful rate facts from the same dataset (for KPIs)

From `machinepass_rates.csv`, hourly lines with a plain dollar amount: median internal rate **$44/hr** (8,094 lines), median external academic **$60/hr** (5,991), median external industry **$113/hr** (5,222); where one facility publishes both, the industry rate is a median **2.9x** the internal rate (4,700 pairs). Use these to turn booked hours into dollars.

## Appendix: every class, price, status and source

`cited` = every price point comes from a public source. `partial` = at least one endpoint is an analyst choice or the source is single-point or non-US.

| Class | Status | Rows | Low | Mid | High | Basis |
|---|---|---|---|---|---|---|
| Atomic force microscope | cited | 182 | $60K | $160K | $300K | Standard $30-100K, advanced $100-300K+ (https://www.afmworkshop.com/afm-products/price-list); Dimension Icon $260-325K (https://www.instrumenthive.com/products/bruker-dimension-icon-atomic-force-microscope-9/) |
| Atomic layer deposition | cited | 80 | $80K | $200K | $350K | Research-grade ALD $80-350K (https://caladansemi.com/blog/lpcvd-vs-pecvd-vs-ald-deposition-equipment-comparison-2026) |
| CNC machining center (Haas VF class) | partial | 64 | $40K | $71K | $150K | Haas VF-2 listed $70,995 (https://www.haascnc.com/machines/vertical-mills/vf-series/models/small/vf-2.html); low and high are analyst choices |
| CNC router | partial | 50 | $2K | $5K | $15K | Mid-size router $2.5-5K (https://craftgineer.com/blog/laser-cutter-vs-cnc-router); high is an analyst choice |
| Confocal microscope | cited | 335 | $200K | $400K | $600K | Research-grade point-scanning $300-600K+, entry $150-300K, spinning disk $200-500K (https://casrai.org/guides/confocal-microscope-cost); model ranges (https://www.labx.com/resources/the-best-confocal-microscopes-of-2026/5753) |
| Multiphoton / super-resolution / light-sheet | cited | 194 | $500K | $750K | $1.00M | High-end multiphoton, super-resolution, STED $500K-$1M+ (https://casrai.org/guides/confocal-microscope-cost) |
| Critical point dryer | cited | 59 | $65K | $85K | $105K | Leica CPD300 estimated $65-105K (https://www.120shop.cn/i750048524) |
| Cryo-TEM 200 kV (Glacios / Talos Arctica class) and unspecified cryo-EM | partial | 43 | $1.80M | $2.40M | $3.40M | UK Glacios awards GBP 1.4-1.5M (https://govmarket.uk/contract/supply-of-glacios-cryo-tem-system-to-ukri-mrc-at-harwell-356038); Leiden EUR 2.21M (https://tenderroster.com/en/notice/737620-2023/); Edinburgh GBP 2.69M (https://www.publiccontractsscotland.gov.uk/search/show/search_view.aspx?ID=DEC495200); converted at about 1.28 USD/GBP and 1.08 USD/EUR |
| Cryo-TEM 300 kV (Titan Krios class) | cited | 18 | $5.00M | $6.90M | $8.00M | Krios G3i $6.905M instrument-only (https://purdue.edu/bot/meetings/past-meetings/2019/02.%20apr/fic/purchase%20electron%20microscope.pdf); $5-7M range (https://www.cryoemservices.com/guides/cryo-em-pricing-guide); Krios G4 $8M (https://www.ualberta.ca/en/news/news-releases-and-statements/news-releases/2025/sept/u-of-a-unveils-cutting-edge-microscope-to-speed-up-medical-discoveries.html) |
| Cryostat | cited | 36 | $22K | $35K | $47K | Leica CM1950 $22,500-$46,786 (https://www.biotechequipmentsales.com/equipment-for-sale/histology-and-pathology/leica-cm1950-cryostat-detail; https://www.scientificlabs.com/en/product/cyrostats/his2290) |
| CVD / PECVD | cited | 97 | $80K | $240K | $400K | PECVD $80-400K (https://caladansemi.com/blog/lpcvd-vs-pecvd-vs-ald-deposition-equipment-comparison-2026) |
| E-beam lithography system | partial | 79 | $400K | $685K | $1.50M | Raith research system about $685K (https://www.instrumenthive.com/products/raith-electron-beam-lithography-system/); low and high are analyst choices (no public range found) |
| Commercial embroidery machine | cited | 21 | $11K | $18K | $25K | Single-head $11-25K (https://equipmentfinancinghq.com/cost/embroidery-machine/) |
| E-beam / thermal evaporator | cited | 141 | $100K | $250K | $450K | New thermal evaporator $100-450K+; e-beam $175-650K+ (https://www.ajaint.com/systems-evaporation) |
| FIB-SEM / dual beam | partial | 143 | $400K | $800K | $1.30M | Basic Ga systems $400-700K, plasma systems $0.9-1.6M (https://www.indexbox.io/store/united-states-fib-sem-instruments-market-analysis-forecast-size-trends-and-insights/); TESCAN AMBER $0.92-1.3M (https://www.instrumenthive.com/products/tescan-amber-ga-focused-ion-beam-scanning-electron-microscope-fib-sem/) |
| Flow cytometer analyzer | cited | 319 | $80K | $170K | $350K | Conventional benchtop $80-167K; five-laser spectral $316-429K (https://www.rdworldonline.com/flow-cytometer-fleets-are-aging-a-new-spectral-sorter-runs-around-570000-to-760000/) |
| Flow cytometry cell sorter | cited | 187 | $282K | $450K | $650K | Conventional sorters $282-536K; spectral $547-765K (https://www.rdworldonline.com/flow-cytometer-fleets-are-aging-a-new-spectral-sorter-runs-around-570000-to-760000/; https://www.excedr.com/blog/how-much-does-a-flow-cytometer-cost) |
| FTIR spectrometer | cited | 67 | $8K | $30K | $50K | FTIR $8-37K, higher-end above $50K (https://www.midlandsci.com/shop/equipment-and-instruments-2/spectroscopy-2/spectrophotometers.html) |
| GC-MS | cited | 47 | $40K | $110K | $300K | Entry $40-75K, mid $80-150K, advanced $150-300K+ (https://www.excedr.com/blog/how-much-does-a-gc-ms-system-cost) |
| Heat press | cited | 5 | $1K | $3K | $10K | Commercial heat press $1,350-5K, industrial flatbed $3-10K (https://www.eastsign.com/news/how-much-does-an-industrial-heat-press-machine-cost-in-2026.html) |
| High-pressure freezer | partial | 16 | $400K | $550K | $700K | Leica EM ICE about US$400-700K from RMB 2.9-5.0M (https://www.antpedia.com/instrument/21348/price/); non-US sources |
| HPLC / UHPLC | cited | 66 | $15K | $60K | $150K | Analytical HPLC $15-80K, UHPLC $80-150K+ (https://mlabsupply.com/blogs/news-articles/how-much-does-an-hplc-system-cost) |
| ICP-MS | cited | 28 | $150K | $300K | $500K | Entry $150-250K, mid $250-350K, high-res $350-500K+ (https://www.excedr.com/blog/how-much-does-an-icp-ms-cost) |
| CO2 laser cutter / engraver | cited | 99 | $2K | $5K | $7K | 60W $2.4K, 100W $3.3-3.5K, production $4.4-7K (https://omtech.com/collections/maker-series-co2-laser-engraver-and-cutter; https://www.machinesformakers.com/compare/lasers) |
| Mask aligner / photolithography | partial | 194 | $19K | $125K | $300K | Used MA6 listings $18,955 (https://dormaequipment.com/product/karl-suss-mask-aligner-ma6) and $125,000 (http://www.iciequipment.com/buy/karl-suss-microtech-ma6-6-aligner); high is an analyst choice for new aligners/steppers |
| Mass spectrometer, type not specified (incl. MALDI) | partial | 175 | $180K | $400K | $750K | Spans triple-quad to Orbitrap ranges in https://protbed.com/articles/hardware-buyers-guide-mass-spectrometry-laboratories |
| High-resolution MS (Orbitrap, Exploris, FT-ICR, timsTOF, Astral) | partial | 99 | $380K | $650K | $1.20M | Benchtop Orbitrap $380-600K; high-end Orbitrap $750K-$2.3M (https://protbed.com/articles/hardware-buyers-guide-mass-spectrometry-laboratories); mid and high are conservative picks inside that range |
| Triple quadrupole LC-MS/MS | cited | 67 | $180K | $300K | $420K | Triple quad $180-420K (https://protbed.com/articles/hardware-buyers-guide-mass-spectrometry-laboratories) |
| Q-TOF / TOF mass spectrometer | cited | 53 | $400K | $550K | $1.10M | Q-TOF $400-550K standard, $450K-$1.1M with ion mobility (https://protbed.com/articles/hardware-buyers-guide-mass-spectrometry-laboratories) |
| NMR 300-500 MHz (and unspecified) | cited | 127 | $300K | $450K | $600K | 400 MHz $300-450K (https://www.chem17.com/tech_news/detail/4268552.html); Bruker 400 NanoBay list $375,470 (https://www.govsci.com/searching/supplier/Bruker/); $600K (https://knowledgeexchange.usp.org/t/cost-effectiveness-of-quantitative-nmr-applications/17008) |
| NMR 600-700 MHz | cited | 41 | $600K | $850K | $1.20M | 600 MHz $700K-$1.2M (https://www.chem17.com/tech_news/detail/4268552.html); Bruker NEO 600 $600-900K (https://thelabguide.com/models/bruker-bruker-avance-neo-600); $800K (https://knowledgeexchange.usp.org/t/cost-effectiveness-of-quantitative-nmr-applications/17008) |
| NMR 800 MHz and above | cited | 10 | $2.00M | $3.50M | $5.00M | 800 MHz+ from $2M (https://www.chem17.com/tech_news/detail/4268552.html); 900 MHz $5M (https://knowledgeexchange.usp.org/t/cost-effectiveness-of-quantitative-nmr-applications/17008) |
| Benchtop NMR (<=100 MHz) | cited | 3 | $25K | $60K | $100K | Benchtop NMR $25K refurbished to $100K multinuclear (https://knowledgeexchange.usp.org/t/cost-effectiveness-of-quantitative-nmr-applications/17008) |
| Plunge freezer / vitrification robot | partial | 39 | $98K | $98K | $98K | Vitrobot about $97,693 incl. accessories, single data point (https://www.emergenresearch.com/industry-report/cryo-sample-preparation-systems-market) |
| FDM / desktop-to-industrial polymer printer | partial | 198 | $3K | $15K | $50K | Industrial FDM $15-50K (https://axiantpartners.com/equipment-financing/articles/3d-printer-financing/); low end is an analyst choice for desktop units |
| Metal additive (DMLS / SLM / binder jet) | cited | 7 | $100K | $400K | $1.00M | Metal DMLS/SLM $100K-$1M+ (https://axiantpartners.com/equipment-financing/articles/3d-printer-financing/; https://www.amcalculator.com/blog/3d-printing-cost-guide-industrial) |
| SLA / resin printer | cited | 44 | $5K | $30K | $80K | SLA/resin $5-80K (https://axiantpartners.com/equipment-financing/articles/3d-printer-financing/) |
| SLS / PolyJet / multi-material polymer printer | partial | 22 | $25K | $100K | $400K | Compact SLS $25-35K, production SLS $100-400K (https://formlabs.com/blog/industrial-3d-printer/); PolyJet mapped to this class by analyst |
| Probe station | partial | 23 | $8K | $25K | $45K | Manual wafer probe stations $8-45K (a web-search summary; the underlying page URL was not captured, so treat as unverified) |
| Stylus profilometer | cited | 121 | $14K | $20K | $27K | Dektak XT about $13.5-27K (https://www.instrumenthive.com/products/bruker-dektakxt-stylus-profilometer/) |
| Raman spectrometer / microscope | cited | 76 | $20K | $100K | $250K | Budget benchtop $20-35K; advanced $70-250K+ (https://www.excedr.com/blog/raman-spectroscopy-instrument-pricing-guide) |
| RIE / ICP-RIE / DRIE etch | partial | 282 | $200K | $380K | $510K | ICP-RIE/DRIE quoted $380-510K (https://www.instrumenthive.com/products/makeway-axic-isolok-icp-rie-deep-reactive-ion-etching-system/); low is an analyst choice for plain RIE |
| Field-emission SEM (floor standing) | cited | 132 | $250K | $400K | $655K | Floor-standing FE-SEM from $250K (https://www.nanoimages.com/desktop-sem-price/); US federal FE-SEM records $364,547-$655,000 (https://www.excedr.com/blog/how-much-does-a-scanning-electron-microscope-cost) |
| SEM, type not specified | partial | 182 | $100K | $250K | $450K | Mid-range SEM $100-300K, high-end $300K-$1M+ (https://www.ciqtekglobal.com/blog/understanding-the-cost-of-scanning-electron-microscopy-sem_b41); FE-SEM records in https://www.excedr.com/blog/how-much-does-a-scanning-electron-microscope-cost |
| Tabletop / desktop SEM | cited | 22 | $30K | $90K | $250K | Desktop SEM $30-120K (https://www.nanoimages.com/desktop-sem-price/); Phenom XL G2 about $250K each (https://www.excedr.com/blog/how-much-does-a-scanning-electron-microscope-cost) |
| Mid-range sequencer (NextSeq, AVITI, Revio, PromethION) | cited | 48 | $335K | $550K | $779K | NextSeq 2000 list $335,000 (https://www.captodayonline.com/product/nextseq-1000-nextseq-2000/); PacBio Revio list $779,000 (https://aseq.substack.com/p/why-does-pacbios-new-sequencer-cost) |
| Illumina NovaSeq 6000 / X class | cited | 25 | $985K | $1.10M | $1.25M | NovaSeq 6000 list $985,000 (https://www.captodayonline.com/product/novaseq-6000/); NovaSeq X Plus list $1.25M (https://www.captodayonline.com/product/novaseq-x-novaseq-x-plus/) |
| Small sequencer (MiSeq, iSeq, MinION, Sanger) | cited | 81 | $28K | $50K | $110K | MiSeq i100 $49,900 / i100 Plus $109,900 (https://www.captodayonline.com/product/miseq-i100/); PromethION 2 Solo $27,955 (https://www.govsci.com/product-detail/Oxford--Nanopore--Technologies/P2SoloCapEx__GSS/EA/) |
| Industrial sewing machine / serger | cited | 47 | $1K | $2K | $5K | Industrial lockstitch $800-5K+; sergers from $1.5K (https://sewingtrip.com/industrial-sewing-machine-price/) |
| Small sample-prep / thin-film tools (sputter coater, plasma cleaner, tube furnace, spin coater) | partial | 299 | $5K | $15K | $50K | Plasma cleaner about $5.3K, tube furnace $7.3-13K (https://www.auroraprosci.com/Aurora-Pro-Scientific?order=ASC&page=21&sort=p.price; https://www.acrossinternational.com/shop-product-by-categories/lab-furnaces/cvd-pecvd.html); high end is an analyst choice |
| Surface plasmon resonance | partial | 13 | $356K | $356K | $356K | Biacore T200 about $356,264, single data point (https://www.govsci.com/product-detail/Cytiva/29003121/EA/) |
| Sputtering system (research) | cited | 130 | $105K | $200K | $350K | Compact magnetron system about $105K; AJA $125-350K (https://www.ajaint.com/systems-sputtering) |
| Transmission electron microscope (120-200 kV) | partial | 275 | $410K | $700K | $1.00M | 120 kV $410-680K (https://www.rdworldonline.com/what-half-a-million-dollars-gets-you-in-electron-microscopy/); 200 kV EUR 756K-942K (https://uniroma3.traspare.com/announcements/80); high end rounded to $1.0M |
| Ultramicrotome | partial | 58 | $24K | $70K | $117K | Used UC7 $23,895 (https://microscopemarketplace.com/products/leica-ultramicrotome-em-uc7-with-mz6-pod-and-tilting-binocular-head); new estimate $116,637 (https://www.peeref.com/products/262854); mid is the midpoint |
| UV-Vis / plate reader / fluorometer | cited | 181 | $4K | $18K | $48K | UV-Vis $3.5-18K; multimode plate readers $13.7-47.5K (https://www.midlandsci.com/shop/equipment-and-instruments-2/spectroscopy-2/spectrophotometers.html) |
| Widefield fluorescence microscope | cited | 469 | $10K | $25K | $47K | Research widefield $10-25K; automated Leica DMi8 $12-47K (https://microscopeinternational.com/inverted-fluorescence-microscopes/) |
| Wire bonder | partial | 51 | $5K | $17K | $22K | Used West Bond listings $4,995 to $21,875 (https://bidservice.com/products/used-west-bond-7700e-79); new price not found |
| XPS / ESCA | cited | 70 | $250K | $450K | $650K | XPS $250-600K, high end $650K-$1.05M (https://www.labx.com/resources/the-best-x-ray-analytical-equipment-of-2026-a-buyers-guide-to-price-and-features/4954) |
| X-ray diffractometer / scattering | cited | 185 | $90K | $200K | $350K | High-performance benchtop $90-130K, research systems $200-350K+ (https://rigaku.com/products/x-ray-diffraction-and-scattering/xrd/learning/blog/how-much-does-xrd-cost; https://www.labx.com/resources/the-best-x-ray-analytical-equipment-of-2026-a-buyers-guide-to-price-and-features/4954) |

## Re-run

This note is a snapshot of the December 5, 2026 estimate. It is not a runnable script.
