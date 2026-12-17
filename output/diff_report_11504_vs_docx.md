# 11504 會後總品項表 (.xlsx) vs 1150504 處方集 (.docx) 差異分析報告

> **比對基準**：以 `115年院內藥品總品項表(11504會後更新).xlsx` 為主。

## 1. 總覽統計

- **Excel 總品項表**：共 **752** 筆資料列（A表聯標 694 筆、B表臨購 58 筆；其中有 **12** 筆臨購品項代碼僅填寫 `B-` 未補後綴）
- **Word 處方集**：共 **687** 筆（拆解單一院內碼 **689** 個，另 **2** 筆無代碼：`Tecentriq`、`Sulfin`）
- **院內碼完全一致（共同品項）**：**595** 筆
- **疑似同藥品但更換院內碼（如聯標 ↔ 臨購 `B-`）**：**33** 組
- **僅在 Excel（處方集疑似漏列／新進用）**：**124** 筆
- **僅在 Word（總品項表無此藥／疑似已停用刪除）**：**61** 筆
- **共同代碼中 ATC 碼差異**：**19** 筆
- **共同代碼中英文商品名差異**：**23** 筆

## 2. Excel 資料清洗提醒：代碼只寫 `B-` 的品項（12 筆）

| 序號 | 英文商品名 | 成分 | 規格 | 健保碼 | 備註 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 3 | Albothyl Sol'n | Policresulen | 360mg/g 100ml | 勞務 | — |
| 7 | Un-impede E.F.C. Tablets 81mg"MACRO" | Aspirin | 81mg | AC551041G0 | — |
| 14 | Cowbalin | Mebendazole | 100mg | AC38744100 | — |
| 16 | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 2.5% Dextrose 2.5L (雙袋) | Peritoneal Dialysis Solution (Low Calcium, 2.5% Dextrose) | 2.5L (雙袋) | B023773229 | — |
| 17 | Dianeal PD-2 Sol'n with 2.5% Dextrose 2.5L | Peritoneal Dialysis Solution (PD-2, 2.5% Dextrose) | 2.5L | B018260229 | — |
| 18 | Ergometrine (永信) | Ergometrine (maleate) | 0.2mg | AC01287100 | — |
| 52 | Lokelma | Sodium zirconium cyclosilicate | 5g | B027668142 | — |
| 53 | 舒凱連續無鈣透析液(B)250MLCRRT non Ca dialysate(B)250ML | Sodium bicarbonate | 250ML (套組B) | AC60483221 | — |
| 53 | 舒凱連續無鈣透析液4750ML (A) CRRT non Ca dialysate | Continuous renal replacement therapy dialysate without calcium (Part A) | 4750ML (套組A) | AC60483221 | — |
| 54 | Support Cal 1.47% CaCl2 | Calcium chloride (dihydrate) | 1.5L | AC60485210 | — |
| 55 | ACD-4 solution"S.T." | Anticoagulant Citrate Dextrose Solution (Formula A) | 1.5L | AC39569210 | — |
| 56 | Gensulin r insulinum humanum 100 iu/ml solution for inj. | Regular Human Insulin | 1 KIU (10ml) | X000372209 | — |

## 3. 疑似「同藥品但更換院內碼」（聯標 ↔ 臨購或換碼，共 33 組）

| Excel 代碼（11504主） | Excel 商品名 | 表別 | Word 舊代碼 | Word 商品名 |
| :--- | :--- | :--- | :--- | :--- |
| `ALBI26` | AlbRx 20(Human Albumin 20%) | A表（聯標） | `ALBI07` | Human Albumin (TBSF) |
| `AZEE09` | Dufanas Nasal Spray | A表（聯標） | `B-DE07` | Dufanas |
| `B-AI14` | Aleviatin Inj. | B表（臨購） | `ALEI01` | Aleviatin inj |
| `B-BE16` | Berotec N | B表（臨購） | `FENE03` | Berotec |
| `B-MI17` | Mannitol 100ml | B表（臨購） | `MANI05` | Mannitol |
| `B-NE01` | N.S. Irrigation 2000ml | B表（臨購） | `N09E05` | N.S. irrigation |
| `B-PE07` | Permethrin 50mg/gm, 5% | B表（臨購） | `B-PE06` | Permethrin Cream |
| `B-SE23` | Spersin Ointment | B表（臨購） | `SPEE01` | Spersin Oint. |
| `B-VI26` | Varivax | B表（臨購） | `VARI01` | Varivax |
| `BILO01` | Bistin(第二代抗組織胺) | A表（聯標） | `B-BO14` | Bistin |
| `EXEO01` | Exelon 3 | A表（聯標） | `EXEE01` | Exelon 3 |
| `FINO07` | Kerendia | A表（聯標） | `B-KO05` | Kerendia |
| `FLUO88` | Actein Effervescent 1200 | A表（聯標） | `ACEO24` | Actein effervescent granules |
| `GVEO00` | Gveza 3/0.03 | A表（聯標） | `GVWO00` | Gveza 3/0.03 |
| `HBVI01` | Engerix-B | A表（聯標） | `B-EI04` | Engerix-B 自費員工自費[BATI22/23/24]公費 |
| `KETI02` | Ketalar | A表（聯標） | `B-KI08` | Ketalar |
| `LANO22` | Lanclean | A表（聯標） | `B-LO15` | Lanclean Chewable Tablet |
| `LEMO01` | Dayvigo | A表（聯標） | `B-DO15` | Dayvigo |
| `LUVO06` | Lote | A表（聯標） | `LOVO04` | Lote |
| `N09I00` | Isotonic Sod. Chloride 20ml | A表（聯標） | `N3-I02` | Sodium Chloride 3% |
| `NYSO00` | Nystatin (永信) | A表（聯標） | `NYSO01` | Nystatin |
| `OSEO03` | Tamiflu | A表（聯標） | `B-TO01` | Tamiflu 自費；公費 |
| `OXLI01` | Xolair | A表（聯標） | `XOLI00` | Xolair |
| `PRAO25` | Mirapex PR 1.5 | A表（聯標） | `PRAO05` | Mirapex |
| `PRPI02` | Fresofol 200 | A表（聯標） | `DIPI04` | Fresofol 1% |
| `REMI00` | Byfavo | A表（聯標） | `B-BI16` | Byfavo |
| `RISI03` | Okedi | A表（聯標） | `B-OI09` | Okedi |
| `SUCI01` | Relaxin | A表（聯標） | `B-RI02` | Relaxin |
| `TADO14` | Cialis 5 | A表（聯標） | `TADO01` | Cialis |
| `TONO03` | Tonvasca | A表（聯標） | `B-TO13` | Tonvasca |
| `TT-I00` | Adsorbed Tetanus Vaccine B.P. 0.5ml | A表（聯標） | `B-TI15` | Adsorbed Tetanus Vaccine B.P. 0.5ml |
| `VANO00` | Vancover cap | A表（聯標） | `B-VO11` | Vancover |
| `B-` | Ergometrine (永信) | B表（臨購） | `ERGO06` | Ergometrine |

## 4. 僅在 Excel（11504 總品項表有，Word 處方集缺，共 124 筆）

| 表別 | 院內碼 | 英文商品名 | 成分與規格 | 健保碼 | 11504 異動註記 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| A表（聯標） | `ACEO26` | Taneasy gr. | Acetylcysteine Granules 600mg | AC61556116 | — |
| A表（聯標） | `ADAO47` | Atanaal(ADAO27) | Nifedipine 5mg | BC288531G0 | — |
| A表（聯標） | `ALOI00` | Aloxi | Palonosetron (HCl) 0.05mg/ml5ml | BC24785221 | — |
| A表（聯標） | `AMIO18` | Ribelite | Amisulpride 200mg | AC48867100 | — |
| A表（聯標） | `AQ-I00` | Water For Inj. | Water for injection 20ml | 勞務 | — |
| A表（聯標） | `ARIO28` | Ezole 5 | Aripiprazole 5mg | AC60584100 | — |
| A表（聯標） | `ATOO47` | Atotin 20 | Atorvastatin calcium 20mg | AC58211100 | — |
| B表（臨購） | `B-AE10` | Alcaine 0.5% | Proparacaine (HCl) 5mg/ml 15ml | B016834421 | — |
| B表（臨購） | `B-AE17` | Acrinol solution 500ml | Ethacridine lactate monohydrate (=Acrinol) 1mg/ml，500ml | 勞務 | — |
| B表（臨購） | `B-CE05` | 醫用二氧化碳氣體 | Medical Carbon Dioxide 500L | 勞務 | — |
| B表（臨購） | `B-CO23` | Proto C-13 Urea Kit | C-13 Urea 15mg/gm 5gm | 待補 | ★ 11504新進用（藥字號納藥劑科管理；屬聯標7類不招標） |
| B表（臨購） | `B-FI16` | Fluarix Trivalent Influenza Vaccine | Influenza virus vaccine (inactivated, surface antigen) 0.5ml | 自費 | — |
| B表（臨購） | `B-JI03` | Jubbonti | Denosumab 60mg/ml 1ml | KC01314209 | — |
| B表（臨購） | `B-KE03` | Kilgerm | Chlorhexidine gluconate 501L | 勞務 | — |
| B表（臨購） | `B-KI09` | 1.49%KCl in NS | Potassium chloride 100ML | AB49479209 | — |
| B表（臨購） | `B-LO16` | Livazebe | Pitavastatin / Ezetimibe 4/10mg | BC28884100 | — |
| B表（臨購） | `B-LO19` | Linagliptin/Metformin Sandoz | Linagliptin / Metformin (HCl) 2.5mg/850mg | BC28907100 | — |
| B表（臨購） | `B-MI18` | M-M-R II(喜美德) | Measles, Mumps, and Rubella virus vaccine (live) 0.5ml | 自費 | — |
| B表（臨購） | `B-OE06` | 嘉南醫用氧氣(普新)500 | Medical Oxygen 500L | AC21684348 | — |
| B表（臨購） | `B-OE08` | 嘉南醫用氧氣 6000 L | Medical Oxygen 6000L | AC21684348 | — |
| B表（臨購） | `B-OE09` | 台北氧氣醫 | Medical Liquid Oxygen KG | A001931329 | — |
| B表（臨購） | `B-TE07` | Tisseel 2ml | Human Fibrinogen / Aprotinin / Human Thrombin / Calcium chloride 91mg/3000KIU/500IU/40µmol(5.88mg) 2ml | B024344209 | — |
| B表（臨購） | `B-WE01` | Sterile Water For Irrigation 2000ml | Water for irrigation 2000ml(軟袋) | AC43351248 | — |
| B表（臨購） | `B-ZI02` | Zelnite | Sodium selenite 166.5mcg (50mcg) | B026315209 | — |
| A表（聯標） | `BENE07` | B.B. Lotion 3800ml | Benzyl benzoate Lotion 250mg/ml3800ml | 勞務 | — |
| A表（聯標） | `BI-E36` | Good-Iodine Aq. 1gal | Povidone-Iodine Aq. Sol'n 100mg/ml1gal,10% | 勞務 | — |
| A表（聯標） | `BRIE05` | Alphagan P Eye Drops | Brimonidine (tartrate) Oph. Sol'n. 1.5mg/ml 5ml | BC23695421 | — |
| A表（聯標） | `BROI03` | Lumicef | Brodalumab 210mg | KC010762DA | — |
| A表（聯標） | `BROO31` | Demil | Bromocriptine (mesylate) 2.5mg | AC32942100 | — |
| A表（聯標） | `BUPI02` | Marcaine | Bupivacaine HCl (monohydrate) 5mg/ml20ml,0.5% | 勞務 | — |
| A表（聯標） | `BURI01` | Burotam 4 | Cefoperazone (sodium) / Sulbactam (sodium) 2gm/2gm | AC61039219 | — |
| A表（聯標） | `CALO07` | Procal | Calcium acetate 667mg | AC367941G0 | — |
| A表（聯標） | `CARE02` | Ginpol Oph. Gel | Carbomer Oph. Gel 2mg/g 10g, 0.2% | AC48473429 | — |
| A表（聯標） | `CHEE00` | Easy Antiseptic Liquid 2% 1L | Chlorhexidine gluconate Sol'n in 75% Ethanol 2% in 75% ethanol 1L | 勞務 | — |
| A表（聯標） | `CHLE03` | Antigerm 5L | Chlorhexidine gluconate Sol'n 4%5L | 勞務 | — |
| A表（聯標） | `CHLE30` | Jun Less Solution | Chlorhexidine gluconate Sol'n 0.5%500ml | 勞務 | — |
| A表（聯標） | `CVVI00` | CVVH sol'n | Calcium chloride dihydrate / Magnesium chloride hexahydrate / Sodium chloride 0.38mg/0.29mg/8.6mg/ml 3L | AC42449216 | — |
| A表（聯標） | `DESE03` | Suprane | Desflurane 240ml | 勞務 | — |
| A表（聯標） | `DESO04` | Desora | Desloratadine 5mg | AC51197100 | — |
| A表（聯標） | `DIAI07` | Dianeal PD-2 Sol'n with 1.5% Dextrose 2L | Dianeal PD-2 Peritoneal dialysis Sol'n with 1.5% Dextrose 1.5%2L | BC22199212 | — |
| A表（聯標） | `DIAI08` | Dianeal PD-2 Sol'n with 2.5% Dextrose 2L | Dianeal PD-2 Peritoneal dialysis Sol'n with 2.5% Dextrose 2.5%2L | BC22198212 | — |
| A表（聯標） | `DIAI09` | Dianeal PD-2 Sol'n with 4.25% Dextrose 2L | Dianeal PD-2 Peritoneal dialysis Sol'n with 4.25% Dextrose 4.25%2L | BC22218212 | — |
| A表（聯標） | `DIAI10` | Dianeal PD-2 Sol'n with 1.5% Dextrose 5L | Dianeal PD-2 Peritoneal Dialysis Sol'n with 1.5% Dextrose 1.5%5L | BC22199221 | — |
| A表（聯標） | `DIAI11` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 1.5% Dextrose 2L (雙袋) | Dianeal Low Calcium (2.5mEq / L) Peritoneal dialysis Sol'n with 1.5% Dextrose 1.5%2L(雙袋) | BC22297212 | — |
| A表（聯標） | `DIAI12` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 2.5% Dextrose 2L (雙袋) | Dianeal Low Calcium (2.5mEq / L) Peritoneal dialysis Sol'n with 2.5% Dextrose 2.5%2L(雙袋) | BC22299212 | — |
| A表（聯標） | `DIAI14` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 1.5% Dextrose 2.5L(單袋) | Dianeal Low Calcium (2.5mEq / L) Peritoneal dialysis Sol'n with 1.5% Dextrose 1.5% 2.5L (雙袋) | BC22297214 | — |
| A表（聯標） | `DIAI15` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 1.5% Dextrose 5L (單袋) | Dianeal Low Calcium (2.5mEq / L) Peritoneal dialysis Sol'n with 1.5% Dextrose 1.5%5L(單袋) | BC22297221 | — |
| A表（聯標） | `DIAI17` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 2.5% Dextrose 2.5L (單袋) | Dianeal Low Calcium (2.5mEq / L) Peritoneal dialysis Sol'n with 2.5% Dextrose 2.5%2.5L(單袋) | BC22299214 | — |
| A表（聯標） | `DIAI18` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 2.5% Dextrose 5L (單袋) | Dianeal Low Calcium (2.5mEq / L) Peritoneal dialysis Sol'n with 2.5% Dextrose 2.5%5L(單袋) | BC22299221 | — |
| A表（聯標） | `DIAI20` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with Dextrose 4.25% 2L | Dianeal Low Calcium (2.5mEq / L) Peritoneal dialysis Sol'n with Dextrose 4.25% 4.25%2L | BC22298212 | — |
| A表（聯標） | `DIAI22` | Dianeal PD-2 Sol'n with 1.5% Dextrose 2.5L (雙袋) | Dianeal PD-2 Peritoneal dialysis Sol'n with 1.5% Dextrose 1.5%2.5L(雙袋) | BC22199214 | — |
| A表（聯標） | `DIAI23` | Dianeal PD-2 Sol'n with 1.5% Dextrose 2.5L (單袋) | Dianeal PD-2 Peritoneal dialysis Sol'n with 1.5% Dextrose 1.5%2.5L(單袋) | BC22199214 | — |
| A表（聯標） | `DIAI25` | Dianeal PD-2 Sol'n with 2.5% Dextrose 2.5L (單袋) | Dianeal PD-2 Peritoneal dialysis Sol'n with 2.5% Dextrose 2.5%2.5L(單袋) | BC22198214 | — |
| A表（聯標） | `DIAI27` | Dianeal PD-2 Sol'n with 2.5% Dextrose 5L (單袋) | Dianeal PD-2 Peritoneal dialysis Sol'n with 2.5% Dextrose 2.5%5L(單袋) | BC22198221 | — |
| A表（聯標） | `DIAI32` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 1.5% Dextrose 2.5L(雙袋) | Dianeal Low Calcium (2.5mEq / L) Peritoneal dialysis Sol'n with 1.5% Dextrose 1.5%2.5L(雙袋) | BC22297214 | — |
| A表（聯標） | `DIOO07` | Mikoton | Dioctyl sodium sulfosuccinate / Bisacodyl / Sennoside 20mg/2mg/10mg | AC610571G0 | — |
| A表（聯標） | `DOXO17` | Xadosin SR | Doxazosin (mesylate) 4mg | AA49920100 | — |
| A表（聯標） | `DURE00` | Duratears Oph. Oint. | Mineral oil (Liquid Paraffin) / Lanolin anhydrous Oph. Oint. 30mg/30mg/g 3.5g | B017121417 | — |
| A表（聯標） | `ENTO15` | Entigin 1 | Entecavir 1mg | AC58334100 | — |
| A表（聯標） | `ETHE00` | Cleansing Alcohol 4L | Ethanol Sol'n 75%4L | 勞務 | — |
| A表（聯標） | `EXTI00` | Extraneal PD Sol'n with 7.5% Icodextrin 2L (單袋) | Extraneal Peritoneal Dialysis Sol'n with 7.5% Icodextrin 7.5%2L(單袋) | BC23687212 | — |
| A表（聯標） | `EXTI01` | Extraneal PD Sol'n with 7.5% Icodextrin 2L (雙袋) | Extraneal Peritoneal Dialysis Sol'n with 7.5% Icodextrin 7.5%2L(雙袋 ) | BC23687212 | — |
| A表（聯標） | `FLUO54` | Pentixol | Flupentixol (2HCl) 3mg | AC52432100 | — |
| A表（聯標） | `G05I25` | Dextrose 5% 500ml (塑膠瓶) | Dextrose 5% 500ml (塑膠瓶) | AC15218277 | — |
| A表（聯標） | `GASO28` | Gastine | Famotidine Granules 20mg/g 1g | AC44500109 | — |
| A表（聯標） | `HEMI01` | Hemodialysis Conc. 300 | Hemodialysis Conc. (NaHCO3 / NaCl ) 66mg/30.6mg/ml3800ml | 勞務 | — |
| A表（聯標） | `HEMI03` | Hemodialysis Conc. 309 | Hemodialysis Conc. (NaCl / KCl / MgCl2.6H2O / CaCl2.2H2O / Acetic acid / Dextrose) 161.3mg/5.48mg/3.76mg/8.13mg/11.06mg/40.515mg/ml3800ml | 勞務 | — |
| A表（聯標） | `HEMI05` | Hemodialysis Conc. 319 | Hemodialysis Conc. (Sodium chloride / Potassium chloride / Magnesium chloride Hexahydrate / Calcium chloride dihydrate / Acetic acid / Dextrose) 161.3mg/5.48mg/3.76mg/6.77mg/11.06mg/40.515mg/ml3800ml | 勞務 | — |
| A表（聯標） | `HEMI09` | Hemodialysis Conc. 308 | Hemodialysis Conc. (Sodium chloride / Potassium chloride / Magnesium chloride Hexahydrate / Calcium chloride dihydrate / Acetic acid / Dextrose) 161.3mg/5.48mg/3.76mg/9.48mg/11.06mg/81.03mg/ml3800ml | 勞務 | — |
| A表（聯標） | `HYDE12` | Hydrogen Peroxide Sol'n | Hydrogen peroxide Sol'n 30mg/ml450ml,3% | 勞務 | — |
| A表（聯標） | `IRBO02` | Irbetan 150 | Irbesartan 150mg | AB55028100 | — |
| A表（聯標） | `KCBO00` | KCB | Tripotassium dicitrate bismuthate 300mg | AC37837100 | — |
| A表（聯標） | `LACO23` | Lac-B | Lactobacillus Bifidus Granules 10mg/gm2gm | 自費 | — |
| A表（聯標） | `LATE01` | Xalatan Eye Sol'n | Latanoprost Eye Sol'n 50mcg/ml 2.5ml | BC22540414 | — |
| A表（聯標） | `LIDE02` | Lido Jelly 2% (井田) | Lidocaine (HCl) Jelly 20mg/g30g,2% | 勞務 | — |
| A表（聯標） | `LOSO38` | Zosatan | Losartan potassium 50mg | AB55931100 | — |
| A表（聯標） | `LURO02` | Latuda | Lurasidone (HCl) 40mg | BC26668100 | — |
| A表（聯標） | `MARI01` | Marcaine Spinal Heavy | Bupivacaine HCl (monohydrate) Spinal Heavy 5mg/ml4ml,0.5% | 勞務 | — |
| A表（聯標） | `MEMO01` | Witgen | Memantine (HCl) 10mg | AC46612100 | — |
| A表（聯標） | `METE11` | Frotin Vag. Supp.(婦專) | Metronidazole Vag. Supp. 250mg | NC00847500 | — |
| A表（聯標） | `METI15` | Mecobal (大豐) | Mecobalamin 500mcg/ml1ml | AC32989209 | — |
| A表（聯標） | `METO20` | Thimazol | Methimazole 5mg | AC102291G0 | — |
| A表（聯標） | `MOSO08` | Mosa | Mosapride (citrate dihydrate) 5mg | AC559901G0 | — |
| A表（聯標） | `MUPE02` | "Shiteh" B.＆N. Bactermin Ointment | Mupirocin Oint. 20mg/gm15gm | AC49744335 | — |
| A表（聯標） | `N3-I00` | 3% Sodium Chloride | Sodium chloride 3%500ml | NC02980277 | — |
| A表（聯標） | `NALI02` | Naldebain ER | Nalbuphine (sebacate) 0.2mg | 自費 | — |
| A表（聯標） | `NALO06` | Notholic | Naltrexone 50mg | 自費 | — |
| A表（聯標） | `NICO20` | Nicorette QuickMist Spray | Nicotine spray 1mg/spray 13.2ml/btl | B027835161 | — |
| A表（聯標） | `NINO02` | Ofev 100 | Nintedanib ethanesulfonate 100mg | BC26569100 | — |
| A表（聯標） | `OESO05` | Synna | Estradiol (valerate)(Tab.1) / Estradiol (valerate)(Tab.2) / Medroxyprogesterone (acetate)(Tab.3) Tab1:2mg
Tab2:2mg
Tab3:10mg | AC45181100 | — |
| A表（聯標） | `PALI08` | Symvaga 150 | Paliperidone palmitate Susp. 100mg/ml 1.5ml | BC28737210 | — |
| A表（聯標） | `PFBI00` | Sonazoid | Perfluorobutane microbubbles 16uL/2ml | 自費 | — |
| A表（聯標） | `PITI01` | Pitressin | Vasopressin 20U/ml 1ml | 待補 | ★ 11504新進用（常態備藥，納高警訊） |
| A表（聯標） | `POVE04` | Sindine Alc. 1gal | Povidone-Iodine Alc. Sol'n 100mg/ml1gal,10% | 勞務 | — |
| A表（聯標） | `PREE01` | Pred Forte | Prednisolone (acetate) Oph. Sol'n 10mg/ml 5ml, 1% | BC18654421 | — |
| A表（聯標） | `SABE01` | A.D.E cream 30gm | Vitamin A / Ergocalciferol / dl-α-Tocophenyl (acetate) Cream 2000IU/12.5mcg/2mg/g30g | A024519343 | — |
| A表（聯標） | `SENO00` | Sennapur | Sennoside A+B 12.5mg | A043488100 | — |
| A表（聯標） | `SERE05` | Seroflo 250 | Fluticasone / Salmeterol Evohaler 250mcg/25mcg/dose 120dose | BC27767157 | — |
| A表（聯標） | `SODE06` | Duraphat Dental Suspension | Sodium Fluoride 50mg/ml10ml | 勞務 | — |
| A表（聯標） | `SODI05` | 0.45% Sod. Chloride 2760ml | Sodium chloride 0.45% 2760ml (軟袋) | AC242122D9 | — |
| A表（聯標） | `SODI09` | Rolikan 250ml | Sodium bicarbonate 70mg/ml 250ml | AC27456265 | — |
| A表（聯標） | `SOFE02` | Softa-Man | Ethanol / 1-Propanol 450mg/180mg/ml500ml | 勞務 | — |
| A表（聯標） | `SUGI00` | Bridion | Sugammadex 100mg/ml2ml | 自費 | — |
| A表（聯標） | `TETO06` | Tetracycline (榮民) | Tetracycline (HCl) 250mg | 待補 | ★ 11504新進用（常態備藥） |
| A表（聯標） | `TEZI00` | Tezspire | Tezepelumab 210mg/1.91ml | KC01215234 | — |
| A表（聯標） | `VALO48` | Valgan | Valganciclovir (HCl) 450mg | BC27592100 | — |
| A表（聯標） | `VANI02` | Vanco | Vancomycin (HCl) 1g | AC37290209 | — |
| A表（聯標） | `VARO01` | Champix 1 | Varenicline (tartrate) 1mg | 自費 | — |
| A表（聯標） | `VCBI03` | C-B Complex | Nicotinamine (Vit. B3) / Thiamine (Vit. B1) / Riboflavin (Vit.B2) phosphate / Pyridoxine (Vit. B6) / Ascorbic acid 10mg/5mg/0.5mg/1mg/50mg/ml2ml | AC33548212 | — |
| A表（聯標） | `VIAO32` | Caseal | Glucosamine (sulfate) (Crystalline) 250mg | 自費 | — |
| A表（聯標） | `VORO03` | Vaway | Voriconazole 200mg | AC59232100 | — |
| A表（聯標） | `WARO09` | Uwarin 1 | Warfarin (sodium) 1mg | AC60391100 | — |
| A表（聯標） | `X10E00` | Xylocaine Spray | Lidocaine Pump Spray 10mg/dose50ml,10% | 勞務 | — |
| B表（臨購） | `B-` | Albothyl Sol'n | Policresulen 360mg/g 100ml | 勞務 | — |
| B表（臨購） | `B-` | Un-impede E.F.C. Tablets 81mg"MACRO" | Aspirin 81mg | AC551041G0 | — |
| B表（臨購） | `B-` | Cowbalin | Mebendazole 100mg | AC38744100 | — |
| B表（臨購） | `B-` | Dianeal Low Calcium (2.5mEq/L) PD Sol'n with 2.5% Dextrose 2.5L (雙袋) | Peritoneal Dialysis Solution (Low Calcium, 2.5% Dextrose) 2.5L (雙袋) | B023773229 | — |
| B表（臨購） | `B-` | Dianeal PD-2 Sol'n with 2.5% Dextrose 2.5L | Peritoneal Dialysis Solution (PD-2, 2.5% Dextrose) 2.5L | B018260229 | — |
| B表（臨購） | `B-` | Lokelma | Sodium zirconium cyclosilicate 5g | B027668142 | — |
| B表（臨購） | `B-` | 舒凱連續無鈣透析液(B)250MLCRRT non Ca dialysate(B)250ML | Sodium bicarbonate 250ML (套組B) | AC60483221 | — |
| B表（臨購） | `B-` | 舒凱連續無鈣透析液4750ML (A) CRRT non Ca dialysate | Continuous renal replacement therapy dialysate without calcium (Part A) 4750ML (套組A) | AC60483221 | — |
| B表（臨購） | `B-` | Support Cal 1.47% CaCl2 | Calcium chloride (dihydrate) 1.5L | AC60485210 | — |
| B表（臨購） | `B-` | ACD-4 solution"S.T." | Anticoagulant Citrate Dextrose Solution (Formula A) 1.5L | AC39569210 | — |
| B表（臨購） | `B-` | Gensulin r insulinum humanum 100 iu/ml solution for inj. | Regular Human Insulin 1 KIU (10ml) | X000372209 | — |

## 5. 僅在 Word（處方集有，11504 總品項表無，共 61 筆）

| 院內碼 | Word 商品名 | Word 成分與規格 (Rx) |
| :--- | :--- | :--- |
| `AFAO00` | Giotrif 30 | Afatinib (dimaleate) 30mg/tab |
| `ATOO43` | Tulip | Atorvastatin 20mg/tab |
| `AZEE08` | Azel cream | Azelaic Acid 200mg/gm, 12gm |
| `B-AO20` | Aspirin | Aspirin 100mg/tab |
| `B-DO18` | Devik | Cholecalciferol  0.625mg/2.5ml/pack |
| `B-LO13` | Lac B | Lactobacillus bifidus powder 10mg/gm, 2gm/pack |
| `B-MI16` | M-M-R II 自費；員工自費 | Live Measles virus 1000 TCID50 + Live Mumps virus 12500 TCID50 + Live Rubella virus 1000 TCID50 0.5ml/ vial |
| `B-MO13` | Metalcaptase | D-Penicillamine  300mg/tab |
| `B-OO02` | Oseltamivir Phosphate for Oral Susp (公費) | Oseltamivir phosphate 6mg/ml, 60ml/btl |
| `B-RE00` | Relenza Rotadisk (公費) | Zanamivir 5mg/tab |
| `B-RI03` | Rho(D) Immune Globulin (Human) Rhogam | Gamma Globulin, Anti-Rho (D) 1500 IU/syringe |
| `B-VI07` | Vaxigrip (巴斯德流感疫苗) 自費 | Split inactivated influenza virus 0.5ml/syringe |
| `BEVI00` | Avastin | Bevacizumab 25mg/ml, 4ml/vial |
| `BICO11` | Abicalutamide | Bicalutamide  50mg/tab |
| `BROO25` | Compound Glycyrrhiza Mixture Tab | Antimony Potassium Tartrate  1mg + Glycyrrhiza Extract 0.48ml + Opium Powder 2.5mg/tab |
| `CHLO24` | Clodrin | Chloral hydrate100mg/ml, 30ml/bottle |
| `DESO00` | Denosin | Desloratadine 5mg/tab |
| `DOGO13` | Surin | Sulpiride 200mg/tab |
| `DONO05` | Remecin | Donepezil HCl 5mg/tab |
| `DULI00` | Trulicity | Dulaglutide 1.5mg/0.5ml/penfill |
| `ENDI00` | Endoxan | Cyclophosphamide  200mg/vial |
| `ESTO01` | Tengen | Estradiol valerate 2mg + Medroxyprogesterone 10mg/tab |
| `FE-O10` | Ferrin | Iron (as polysaccharide complex) 150mg+ Folic acid 1mg+ Cyanocobalamin(vit B12)  0.025mg/cap |
| `FLUE16` | Seretide 250 Evohaler | Fluticasone propionate 250mcg + Salmeterol propionate 25mcg/dose, 120 doses/bot |
| `FLUI01` | Fluanxol Depot | Flupentixol decanoate 20mg/ml, 1ml/amp |
| `FLUO13` | Fluanxol | Flupentixol 3mg/tab |
| `G05I06` | Dextrose 5% 500ml | Glucose 5% 500ml/bot |
| `GALI00` | Emgality | Galcanezumab  120mg/ml, 1ml/syringe |
| `GEMI01` | Gemmis | Gemcitabine HCl 228mg/6ml/vial (Potency eq. to Gemcitabine 200mg) |
| `HALO27` | Haldomin | Haloperidol 2mg/ml, 100ml /Btl |
| `HBVI99` | Engerix-B 自費員工自費[BATI22/23/24]公費 | Purified Hepatitis-B surface antigen protein 20mcg/1ml/vial |
| `IRBO07` | Zydus Irbesartan | Irbesartan 150mg/tab |
| `LINO06` | Trajenta Duo | Linagliptin 2.5mg + Metformin HCl 850mg/tab |
| `MEMO03` | Evy | Memantine HCl 10mg/tab |
| `METO22` | Methimazole | Methimazole 5mg/tab |
| `MMRI99` | M-M-R II 自費；員工自費 | Live Measles virus 1000 TCID50 + Live Mumps virus 12500 TCID50 + Live Rubella virus 1000 TCID50 0.5ml/ vial |
| `MOSO05` | Weymosa | Mosapride citrate 5mg/tab |
| `MYCO03` | Mycocep | Mycophenolate mofetil  250mg/cap |
| `NARO00` | Nargin | Nordazepam 5 mg/tab |
| `NIMO00` | Nimotop | Nimodipine 30mg/tab |
| `OLMO10` | Eusartan 40 | Olmesartan medoxomil 40mg/tab |
| `OSEO00` | Tamiflu 自費；公費 | Oseltamivir phosphate 75mg/cap |
| `PACI16` | Formoxol | Paclitaxel 30mg/5ml/vial |
| `PALI00` | Invega Sustenna 150 | Paliperidone 100mg/ml, 1.5ml/Syringe |
| `PARO05` | Syntocriptine | Bromocriptine Mesylate 2.5mg/tab |
| `PERI04` | Perjeta | Pertuzumab 30mg/ml 14ml/vial |
| `RI-I04` | Actrapid 單位vial; 單位iu | Human Monocomponent Insulin 100IU/ml, 10ml/vial |
| `RI-I99` | Actrapid 單位vial; 單位iu | Human Monocomponent Insulin 100IU/ml, 10ml/vial |
| `SABE00` | Sabina | Vitamin A 200000IU + Ergocalciferol 1.25mg + Vitamin E 200mg/100g, 30g/tube |
| `SANO07` | Sandimmun Neoral soft cap | Cyclosporin  25mg/soft cap |
| `SEMO01` | Rybelsus 7 | Semaglutide 7 mg/tab |
| `SENO01` | Through | Sennosides 20mg/tab |
| `TRAI15` | Herzuma | Trastuzumab-pkrb  440mg/vial |
| `TRAO21` | Trazone 50 | Trazodone HCl 50mg/tab |
| `VANI09` | Vanlyo | Vancomycin HCl 1g/vial |
| `VCBI02` | Bilcinin | Thiamine HCl 5mg + Riboflavin phosphate 0.5mg + Ascorbic acid 50mg + Pyridoxine 1mg + Nicotinamide HCl 12.5mg/ml, 2ml/amp |
| `VIAO27` | Glusamin | Glucosamine sulfate 250mg/cap |
| `VINO00` | Navelbine | Vinorelbine 20mg/cap |
| `VORO01` | Voriconazole | Voriconazole 200mg/tab |
| `YUTI01` | Anpo inj | Ritodrine HCl 10mg/ml 5ml/amp |
| `YUTO02` | Anpo | Ritodrine HCl 10mg/tab |

## 6. 共同院內碼之 ATC 碼差異（共 19 筆）

| 院內碼 | 商品名 | Excel ATC | Word ATC |
| :--- | :--- | :--- | :--- |
| `ANEO05` | Tricon | `J01XD01` | `P01AB01` |
| `AZUE00` | Holisoon Spray | `A03AX91` | `A01AD11` |
| `B-BI08` | Bicillin-LA2.4 MIU暫代 | `J01CE08` | `J01CE01` |
| `B-BO10` | Baritop LV | `V08BA02` | `V08BA` |
| `BOWO00` | Bowklean Powder | `A06AD17` | `A06AB58` |
| `CALE07` | Calponex Ointment | `D05AX02` | `D05AX01` |
| `CILO04` | Pleya | `B01AC91` | `B01AC23` |
| `DERO00` | Acarizax | `V01AA` | `V01AA03` |
| `GLXO00` | Glyxambi | `A10BK03` | `A10BD19` |
| `HIVO06` | Genvoya | `J05AR18` | `J05AR19` |
| `INSI17` | Tresiba FlexTouch | `A10AE05` | `A10AE06` |
| `INSI19` | Ryzodeg FlexTouch | `A10AE05` | `A10AD06` |
| `N-CI00` | Codeine inj | `R05FA02` | `R05DA04` |
| `N-RI00` | Remifentanil | `N01AH06` | `N01AH02` |
| `PGEI00` | Promostan | `C01EA01` | `C04EA01` |
| `SALE03` | Salic Ointment | `D01AE20` | `D01AE12` |
| `SINE06` | Sinomin Oph. Sol'n | `S01AB91` | `S01AB` |
| `SMOI04` | SMOFlipid 20% | `B05BA10` | `B05BA02` |
| `UMEE02` | Trelegy Ellipta (DPI)大 | `R03AL03` | `R03AL08` |

## 7. 共同院內碼之英文商品名差異（共 23 筆）

| 院內碼 | Excel 商品名 | Word 商品名 |
| :--- | :--- | :--- |
| `AMII37` | Aminophyllin inj. (大豐) | Aminophylline |
| `BETE04` | Eye Betason-N Ointment | Eye Betason-N eye oint. |
| `BETO28` | Betmiga PR 50 | Betmiga 50 PR |
| `CLEE08` | Royalsense Gel 10g | Royalsense 10gm |
| `DONO04` | Donepezil OD | Donepezil Mylan OD |
| `DORI05` | Midatin 15 | Midatin inj |
| `EM-E04` | Erythrocin Oph. Oint. | Erythroic oph. oint 1% |
| `ERGI05` | Methylergonovine(Methergin) | Methylergonovine inj |
| `ERTI01` | Ertacure | Ertapenem |
| `FLUE04` | Fluorone Oph. Susp. 0.1% | Fluorone 0.1% |
| `G10I04` | 10% Glucose | Glucose 10% 500ml |
| `INSI19` | Ryzodeg FlexTouch | Ryzodeg FlexPen |
| `KENE03` | Nincort Oral Base Gel 5g | Nincort oral gel |
| `LEVI28` | Keppra inj. | Keppra Infusion |
| `MYCE02` | Mycomb Otic Drops | Mycomb otic sol'n |
| `N-AI02` | Alfentanil-HAMELN Inj | Alfentanil inj. |
| `N09I22` | Sod. Chloride 0.9% 1000ml (台裕) | Solutio Natrii Chloridi Isotonica 1000ml |
| `N09I31` | Saline 0.9% 100ml (南光-袋) | Saline injection 0.9% 100ml |
| `N09I35` | Sod. Chloride 0.9% 500ml (台裕-袋) | Sodium Chloride 500ml |
| `N45I04` | 0.45% Sod. Chloride 500ml (信東-瓶) | Sodium Chloride 0.45% |
| `THEO10` | Xanthium 200 SR | Xanthium SR |
| `VILO01` | Galvus Met 500 | Galvus Met 50/500 |
| `X2-I01` | Xylocaine 2% 5ml | Xylocaine 5ml |