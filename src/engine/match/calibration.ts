/**
 * Maç motoru kalibrasyon sabitleri — TEK KAYNAK.
 *
 * Bağlayıcı sayılar docs/KARARLAR.md (K1–K11) maddelerinden gelir; her sabitin yanında
 * kaynağı yazılıdır. "Tohum" etiketli değerler hızlı model kalibrasyon testleriyle
 * (tests/engine/*) ayarlanmıştır; değiştirmek golden-seed/sürüm kapısından geçmelidir
 * (TEST_PLANI §22). Ölçekler: nitelikler 1–20 → N(a) = (a−1)/19; bağlam [0,1];
 * kondisyon/moral 0–100.
 */

/**
 * 0.2.0: K2 sabiti gerekçesi, σ_m 0.30 → 0.52, genel nitelik payı γ, pozisyon ağırlıkları (denetim turu 2).
 * σ_m = 0.52 ve γ = 0.50 K3'te yazılı DEĞİLDİR: K3'ten sapma, karar bekliyor (aşağıda ELO_BRIDGE.gammaSigma, ROLE_GENERAL_SHARE).
 */
export const ENGINE_VERSION = 'fast-0.2.0';
export const CALIBRATION_PROFILE_ID = 'orta-v0.2-k1k11';

// ---------------------------------------------------------------------------
// K1 — şut konumu dağılımı ve xG lojiti (MAC_MOTORU §7.8)
// ---------------------------------------------------------------------------
export const SHOT_LOCATION = {
  xOffset: 5.5, // m; x = 5.5 + Gamma(2.0, 5.5)
  xGammaShape: 2.0,
  xGammaScale: 5.5,
  ySdBase: 6, // y ~ Normal(0, 6 + 0.15x)
  ySdPerX: 0.15,
  yMaxAbs: 30,
  goalHalfWidth: 3.66, // m (kale ağzı 7.32 m)
  pressureBeta: [2, 3.2] as const, // ort. 0.38
  blockersBeta: [1.5, 5] as const, // ort. 0.23
} as const;

export const XG_LOGIT = {
  a: 0.40, // K1 nihai sabit (eski 2.77 → 1.00 → 0.40); (a, 0.80, 0.095) birlikte ayarlanır
  lnTheta: 0.80,
  thetaFloor: 0.08,
  distance: -0.095,
  pressure: -0.75,
  blockers: -0.35,
  rawMin: 0.01, // xG_ham = clamp(σ(z), 0.01, 0.85) (§7.8)
  rawMax: 0.85,
  header: -0.20, // §7.8 vücut parçası tablosu (kafa vuruşu)
} as const;

// ---------------------------------------------------------------------------
// K2 — tek koşullu şut ağacı (MAC_MOTORU §7.9; kaleci yalnız 3. düğümde)
// ---------------------------------------------------------------------------
export const SHOT_TREE = {
  /** z̄: K1 dağılımındaki ortalama z_xG. Ölçülen (32 768 örnek, tests/engine/shots.test.ts): −2.504 (tohum ≈ −2.5). */
  zBar: -2.504,
  block: { c: -1.046, blockers: 1.6, blockersMean: 0.23, pressure: 0.5, pressureMean: 0.38, min: 0.02, max: 0.75 },
  onTarget: { c: -0.163, technique: 1.2, pressure: -0.8, pressureMean: 0.38, zxg: 0.3, min: 0.10, max: 0.85 },
  /**
   * Gol | isabet sabiti c = −1.34 (K2 metnindeki −0.806 yerine; belge güncellemesi ayrıca yapılacak).
   *
   * BAĞLAYICI HEDEF: xG/şut = 0.105, PENALTILAR DAHİL (maç istatistiğindeki tüm şutlar; penaltı xG = 0.76).
   * K7 profili: 28.72 ağaç şutu + 0.28 penaltı = 29 şut → ağaç (penaltı HARİÇ) ortalaması
   * (29·0.105 − 0.28·0.755)/28.72 ≈ 0.099 TÜRETİLMİŞ değerdir, ayrı hedef değildir.
   *
   * Gerekçe (gerçek K1 dağılımında ölçüldü; 32 768 örnek, N(şutçu) = N(kaleci) = 0.5):
   *   c = −0.806 → ağaç xG/şut 0.133, gol|isabet 0.391; penaltı dahil xG/şut 0.139 → 29 şutta ≈ 3.85–4.0 gol.
   *     K2'deki "0.309 / 0.105 / 3.04 gol" sağlaması TEK "ortalama şut" üzerinden yapılmıştı; z_xG'nin
   *     dağılımı geniş ve σ dışbükey olduğundan dağılım ortalaması ortalama şutun değerinden yüksektir.
   *   c = −0.89 (MAC_MOTORU §12.9 önerisi; aynı "ortalama şut" aritmetiğiyle türetildi) → ağaç 0.127,
   *     penaltı dahil 0.133, ≈ 3.87 gol: hedefi tutmaz, bu yüzden kullanılmadı.
   *   c = −1.34 → ağaç 0.0989, gol|isabet 0.291; penaltı dahil xG/şut 0.1053, 29 şut → 3.05 gol (K11 hedefi).
   *     Maç ölçümü (tests/engine/calibration.test.ts): xG/şut ≈ 0.104, gol|isabet ≈ 0.30, kurtarış ≈ %70.
   * Nitelik katsayıları (1.10 / 0.60 / 0.45) ve isabet düğümü (isabet/şut 0.34) değişmedi; yalnız sabit kaydı.
   */
  goal: { c: -1.34, zxg: 1.10, finishing: 0.60, goalkeeper: -0.45, min: 0.03, max: 0.92 },
  /** İsabetsizlerin %4'ü direk (§7.9). */
  postShareOfMisses: 0.04,
  /** Kaleci bileşiği ağırlıkları (§4.6; K2 "belgedeki ağırlıkları koru"). */
  gkComposite: { reflexes: 0.40, goalkeeper_positioning: 0.33, goalkeeper_agility: 0.16, one_on_ones: 0.11 },
  /** Teknik şut: d ≤ 18 m `shooting`, d > 18 m `long_shots` (§4.6). */
  longShotDistance: 18,
} as const;

/** Raporlanan xG ve gol üretimi için referans nitelik: N = 0.5 (K2 merkezleme). */
export const REFERENCE_N = 0.5;

// ---------------------------------------------------------------------------
// K3 — nitelik → Elo köprüsü ve skor dağılımı (MAC_MOTORU §12.2)
// ---------------------------------------------------------------------------
export const ELO_BRIDGE = {
  /** ln(λ_ev/λ_dep) = 0.0045·ΔE + h */
  lnRatioPerElo: 0.0045,
  /** Ev avantajı h = 0.20 (§8.11; tek tanım). Seyirci çarpanı bunun parçasıdır (çift sayım yok). */
  homeAdvantage: 0.20,
  /** 1 G puanı ≈ 12 Elo. */
  eloPerG: 12,
  /** 1 nitelik puanı = 5 yetenek puanı (G 0–100 ölçeği). */
  skillPerAttributePoint: 5,
  /**
   * Lig toplam gol parametresi (λ_ev + λ_dep, penaltılar dahil). K3 orta profil 2.95–3.05;
   * §12.1 hedefi 29 × 0.105 ≈ 3.05. Tohum: 3.06 (maç içi dinamik kayıpları — yorgunluk, skor durumu —
   * telafi edilerek ölçülen lig ortalaması ≈ 3.03–3.05).
   */
  leagueTotalGoals: 3.14,
  /**
   * Maç-takım gamma çarpanı σ_m (negatif binom; şekil k = 1/σ²).
   *
   * ⚠ K3'TEN SAPMA — KARAR BEKLİYOR (Mühendis/Gurkan onayı). K3 (docs/KARARLAR.md) σ_m = 0.30 (k ≈ 11.1) yazar;
   * K3'te izin verilmiş bir aralık veya "kol" YOKTUR. 0.52 (k ≈ 3.7) K3'te yazılı bir değer değildir; KARARLAR
   * güncellenene kadar geçici kalibrasyon tercihidir. Onaylanmazsa 0.30'a dönülür ve ΔE=200 bandı yeniden tartışılır.
   *
   * Gerekçe: K3'ün kendi analitik modeli (eğim 0.0045, toplam ≈ 3.0–3.14) σ_m = 0.30'da ΔE=200 için S = 0.746–0.751
   * (G %64.7) verir; TEST_PLANI §6.6'nın türetilmiş hedefi S 0.705–0.73 (G %60–63) bununla üretilemez — yani K3'ün
   * σ_m değeri ile K3'ün kendi W/D/L tablosu çelişir. S neredeyse yalnız σ_m'ye duyarlıdır: σ_m 0.50 → 200: 0.723,
   * 400: 0.854; 0.52 → 0.721 / 0.851; 0.56 → 0.716 / 0.844 (400'ün türetilmiş alt sınırı 0.845). 0.52 iki bandın
   * ortak aralığının ortasıdır. Dixon–Coles ρ (isteğe bağlı) S'yi kıpırdatmaz (ρ −0.05 → ΔS < 0.001), yalnız
   * beraberliği ≈ +1 puan artırır; 400'de beraberlik bandın üst ucuna yakın olduğundan ρ = 0 bırakıldı.
   *
   * Yan etki ölçümü (motor, eşit güç + ev avantajı, 20 000 maç; tests/engine/calibration.test.ts skor dağılımı):
   *   σ_m 0.52: 0-0 %8.0, toplam gol var/ort 1.39 (gerçekçi 1.1–1.4 bandının üst ucu; saf NB'de yapısal ≈ 1.41),
   *             5+ gollü maç %21.0, takım 0 gol %28.4; ΔE 200 G %62.1 / sürpriz %17.2; ΔE 400 sürpriz %6.8.
   *   σ_m 0.30: 0-0 %5.9 (gerçekçi %6–10 bandının altı), var/ort 1.11, 5+ %19.5, takım 0 gol %24.3;
   *             ΔE 200 G %65.2 (K3 %60–63 DIŞI) / sürpriz %15.3; ΔE 400 sürpriz %5.2.
   * Ölçüm: tests/engine/elo-*.test.ts, calibration.test.ts.
   */
  gammaSigma: 0.52,
} as const;

/**
 * Pozisyon ağırlıkları (G = Σ w_i · RolEtkinYetenek_i; lineup içinde toplam 1'e normalize).
 * Kaleci ağırlığı bilinçli olarak küçük: kalecinin kurtarış etkisi şut ağacında (K2, tek yer);
 * G'de yalnız dağıtım/alan hâkimiyeti gibi yan bileşenler → kaleci 8→16 toplamı ≤ +50 Elo (K3).
 *
 * Hücum mevkilerinin (ST, AMC, ML/MR) G ağırlığı düşüktür, çünkü bu oyuncuların etkisinin büyük bölümü
 * şut ağacından gelir (şut payı yüksek: bitiricilik/şut/uzaktan şut, ST'de ayrıca topsuz koşu → şut payı).
 * Kalibrasyon (tests/engine/role-elo*.test.ts): "bir oyuncunun TÜM rol nitelikleri 8→16" G + ağaç toplamı
 * her mevkide ≤ +45 Elo (K3). Eski değerler (GK 0.025, DC 0.088, DL/DR 0.085, DM/MC/AMC 0.095, ML/MR 0.09,
 * ST 0.10) ile ölçüm: DC ≈ 50, MC ≈ 52, ML ≈ 55, AMC ≈ 58, ST ≈ 75 Elo idi.
 */
export const POSITION_WEIGHT = {
  GK: 0.030, DC: 0.108, DL: 0.110, DR: 0.110, DM: 0.105, MC: 0.099, ML: 0.092, MR: 0.092, AMC: 0.075, ST: 0.055,
} as const;

/**
 * Genel nitelik payı γ: RolEtkinYetenek = 5 · [(1 − γ)·Σ_rol w_a·a + γ·ortalama(GENEL nitelikler)].
 *
 * ⚠ K3'TEN SAPMA — KARAR BEKLİYOR (Mühendis/Gurkan onayı). K3 RolEtkinYetenek'i yalnız rol niteliklerinden tanımlar;
 * γ (genel nitelik payı) K3'te YAZILI bir parametre değildir, değeri 0.50 K3'ten gelmez. KARARLAR güncellenene kadar
 * geçici kalibrasyon tercihidir. Tekdüze nitelik farkının ölçeği (1 nitelik puanı = 5 yetenek puanı) korunur.
 *
 * Gerekçe (K3 iç aritmetiği): Σw = 1, 1 nitelik puanı = 5 yetenek puanı, 1 G = 12 Elo ise 11 oyuncunun TÜM rol
 * nitelikleri 8→16 toplamı G'den tam 8·5·12 = 480 Elo eder; buna ağaç katkıları (kaleci ≈ 24, saha
 * oyuncularının şut/bitiricilik/kafa ≈ 80) eklenir ≈ 585 Elo. Oyuncu başı sınırların toplamı ise
 * 10·45 + 50 = 500 Elo. Yani γ = 0 iken "saha oyuncusu ≤ +45" hiçbir ağırlık dağılımıyla sağlanamaz.
 * Genel bileşen bu toplamı ≈ %70'e indirir; TEKDÜZE nitelik farkı yine 1 puan = 5 yetenek puanı verir
 * (K3 ölçeği ve Elo 0/100/200/400 tablosu değişmez). Ağaç nitelikleri (şut/bitiricilik/uzaktan/penaltı) ve
 * kaleci nitelikleri GENEL kümeye girmez (K2 çift sayım yasağı).
 */
export const ROLE_GENERAL_SHARE = { GK: 0, outfield: 0.50 } as const;
export const GENERAL_ATTRIBUTES = [
  'passing', 'first_touch', 'dribbling', 'technique', 'crossing', 'marking', 'tackling', 'aerial_ability',
  'decision_making', 'vision', 'composure', 'anticipation', 'off_the_ball', 'positioning', 'concentration',
  'work_rate', 'teamwork', 'acceleration', 'pace', 'agility', 'strength', 'stamina',
] as const;

/**
 * Rol nitelik ağırlıkları (G kanalı). Toplam 1; tek nitelik ağırlığı ≤ 0.25 (K3: tek nitelik 8→16 ≤ +25 Elo;
 * en büyük: DC marking ≈ +7.6 Elo — (1 − γ)·0.20 ağırlık × 40 yetenek puanı × pozisyon payı × 12; ölçüm tests/engine/attributes.test.ts).
 * `shooting`, `finishing`, `long_shots` ve kalecinin kurtarış bileşenleri
 * G'ye GİRMEZ: bunların etkisi yalnız şut ağacındadır (K2), çift sayım olmaz.
 */
export const ROLE_WEIGHTS = {
  GK: { handling: 0.25, command_of_area: 0.20, distribution: 0.20, goalkeeper_aerial_ability: 0.20, goalkeeper_decision_making: 0.15 },
  DC: { marking: 0.20, tackling: 0.18, positioning: 0.18, aerial_ability: 0.12, strength: 0.10, anticipation: 0.08, concentration: 0.07, pace: 0.04, acceleration: 0.03 },
  DL: { tackling: 0.14, marking: 0.12, positioning: 0.12, pace: 0.12, stamina: 0.10, crossing: 0.10, acceleration: 0.08, work_rate: 0.08, passing: 0.07, anticipation: 0.07 },
  DR: { tackling: 0.14, marking: 0.12, positioning: 0.12, pace: 0.12, stamina: 0.10, crossing: 0.10, acceleration: 0.08, work_rate: 0.08, passing: 0.07, anticipation: 0.07 },
  DM: { tackling: 0.16, positioning: 0.16, passing: 0.14, anticipation: 0.12, decision_making: 0.10, marking: 0.08, work_rate: 0.08, stamina: 0.06, first_touch: 0.05, composure: 0.05 },
  MC: { passing: 0.18, vision: 0.12, decision_making: 0.12, first_touch: 0.10, teamwork: 0.10, technique: 0.08, work_rate: 0.08, stamina: 0.08, tackling: 0.08, anticipation: 0.06 },
  ML: { crossing: 0.14, dribbling: 0.14, pace: 0.12, acceleration: 0.10, passing: 0.10, stamina: 0.10, technique: 0.08, work_rate: 0.08, off_the_ball: 0.08, first_touch: 0.06 },
  MR: { crossing: 0.14, dribbling: 0.14, pace: 0.12, acceleration: 0.10, passing: 0.10, stamina: 0.10, technique: 0.08, work_rate: 0.08, off_the_ball: 0.08, first_touch: 0.06 },
  AMC: { passing: 0.16, vision: 0.16, first_touch: 0.12, dribbling: 0.12, technique: 0.10, decision_making: 0.10, off_the_ball: 0.10, composure: 0.08, agility: 0.06 },
  ST: { off_the_ball: 0.22, composure: 0.14, first_touch: 0.14, acceleration: 0.12, pace: 0.08, strength: 0.08, aerial_ability: 0.08, dribbling: 0.08, anticipation: 0.06 },
} as const;

/** Mevki aşinalığı: etken = 0.75 + 0.25·min(1, p/90); çok yönlülük kalan cezanın %30'una kadarını siler. */
export const FAMILIARITY = { floor: 0.75, naturalAt: 90, versatilityRelief: 0.30 } as const;

// ---------------------------------------------------------------------------
// K4 — bağlamsal çarpanlar ve birleşik tavan (MAC_MOTORU §8.9–8.13)
// ---------------------------------------------------------------------------
export const MULTIPLIERS = {
  chemistryMin: 0.96, chemistrySpan: 0.08, // 0.96 + 0.08·cohesion/100
  formMin: 0.96, formSpan: 0.08, // 0.96 + 0.08·N(form)
  moraleCoef: 0.024, confidenceCoef: 0.016, mentalMin: 0.96, mentalMax: 1.04,
  crowdHome: 0.025, crowdAway: 0.010, // ev 1 + 0.025s, deplasman 1 − 0.010s (h'nin parçası)
  bigMatchCoef: 0.06, // 1 + 0.06(N − 0.5)·importance
  capWidth: 0.10, // M = 1 + 0.10·tanh((ΠM − 1)/0.10) → 0.90–1.10
} as const;

/** §4.5 PerformansVaryansı: σ_ε = 0.08·(1.25 − 0.50·N(tutarlılık)), ±2σ kırpılır. */
export const PERFORMANCE_VARIANCE = { base: 0.08, a: 1.25, b: 0.50, clipSigmas: 2 } as const;

// ---------------------------------------------------------------------------
// K5 — kondisyon (MAC_MOTORU §8.6, §10.1)
// ---------------------------------------------------------------------------
export const FATIGUE = {
  /** FatigueFactor(C) = 0.70 + 0.30·C/100 */
  ffBase: 0.70,
  ffSpan: 0.30,
  /** Teknik/karar uygulamasına yarım ağırlık: 1 − 0.5(1 − FF) (§10.1). */
  techniqueWeight: 0.5,
  /** ΔC/10 dk = −(1.00 + 1.80·Tempo + 1.50·Press + 0.50·RunLoad)·Effort·Weather·K + Recovery */
  drainBase: 1.00, drainTempo: 1.80, drainPress: 1.50, drainRunLoad: 0.50,
  kNaturalFitness: 0.30, kStamina: 0.10, kCentre: 0.474,
  recoveryStamina: 0.08, recoveryProfessionalism: 0.05,
  /** Kalecinin koşu yükü düşük: tempo/pres terimleri ×0.3. */
  goalkeeperDrainScale: 0.30,
  runLoad: { GK: 0.05, DC: 0.30, DL: 0.70, DR: 0.70, DM: 0.50, MC: 0.55, ML: 0.65, MR: 0.65, AMC: 0.50, ST: 0.45 },
  /** Hava yükü: 1 + 0.015·max(0, T − 22), 0.9–1.3 aralığında. */
  heatPerDegree: 0.015, heatFrom: 22,
  sliceMinutes: 10,
} as const;

// ---------------------------------------------------------------------------
// K6 — taktik uyum matrisi (MAC_MOTORU §9.1; sıfır toplamlı, baskınlıksız)
// ---------------------------------------------------------------------------
export const ATTACK_PLANS = ['short_buildup', 'long_ball', 'wing_play', 'central_attack', 'through_balls', 'slow_buildup', 'fast_transition'] as const;
export const DEFENCE_PLANS = ['high_press', 'deep_block', 'back_three', 'wide_block', 'counter'] as const;
/** Satır = hücum planı, sütun = rakibin savunma planı (§9.1 yeni matris, aynen). */
export const TACTIC_MATRIX: readonly (readonly number[])[] = [
  [-0.07, 0.05, 0.02, 0.01, -0.01],
  [0.05, -0.03, -0.04, -0.01, 0.03],
  [-0.01, 0.05, 0.04, -0.06, -0.02],
  [-0.03, -0.04, -0.02, 0.05, 0.04],
  [0.07, -0.06, -0.01, 0.02, -0.02],
  [-0.05, 0.05, 0.01, 0.01, -0.02],
  [0.04, -0.02, 0.00, -0.02, 0.00],
];
/**
 * Matris bonusu → ln λ. Hızlı modelde fayda ölçeği yerine doğrudan beklenen gol oranına bağlanır:
 * +0.07 → ln λ +0.14 → ≈ +0.21 gol (K11: iyi uyum +0.15…+0.30 gol farkı). Tohum.
 */
export const MATRIX_LN_SCALE = 2.0;

/**
 * Takım talimatı → ln λ ofsetleri (tohum). d = 2(x − 0.5) ∈ [−1, 1]. "own" = takımın kendi
 * golü, "conceded" = rakibin golü. Bedelsiz talimat yok (K5/K6): her kazanç ya rakibe ya
 * kondisyona maliyet üretir. ±%25 kaydırıcı → |ΔS| ≤ 0.04 (TEST_PLANI T1).
 */
export const TACTIC_EFFECTS = {
  commitmentOwn: 0.10, commitmentConceded: 0.10,
  tempoOwn: 0.03, tempoConceded: 0.015, tempoChains: 0.08,
  /** Pres kazancı, takımın ortalama FatigueFactor'üyle sönümlenir (yorgun pres etkisiz). */
  pressOwn: 0.05, pressConcededHighLine: 0.02,
  lineOwn: 0.02, lineConceded: 0.04,
  patiencePossession: 0.07, patienceQualityDz: 0.15, patienceConceded: -0.02,
  widthCornerBoost: 0.25, widthQualityDz: -0.06,
  /** Mücadele sertliği faulü ayrıca §7.11 lojitinde TackleIntensity (0.55) üzerinden artırır. */
  challengeConceded: -0.02,
  counterOwn: 0.04,
  longBallVsPress: 0.03, longBallPossession: -0.04,
  /** Derin blok: rakibin şut kalitesi düşer (Δz), şut sayısı artar (otomatik telafi) ve maç olay seviyesi azalır. */
  deepBlockOppDz: -0.35, deepBlockOwn: -0.04, deepBlockConceded: -0.04,
} as const;

/** §10.5 skor durumu: Urgency = clamp(t/T·(−s)/(1+|s|), −0.5, 0.5). Tohum katsayılar. */
/**
 * Simetrik tutuldu (geride olan hücuma kalkar, önde olan kontra bulur → iki λ birlikte artar). Asimetrik
 * "geri dönüş" etkisi (ör. 0.20/0.12/0.05) beraberliği şişirip ΔE=400'de zayıf galibiyetini %4'ün altına
 * itiyordu (ölçüldü), bu yüzden oran değiştirmeyen biçim seçildi. Büyüklük de küçük tutuldu: yalnız skor
 * farkı varken λ artırmak, eşit skor durumlarını "kalıcı" yapıp beraberliği ≈ +1.5 puan şişiriyordu (0.08'de ölçüldü).
 */
export const SCORE_STATE = { trailingOwn: 0.03, trailingConcededToLeader: 0.03, leadingCaution: 0.0 } as const;

// ---------------------------------------------------------------------------
// K7 — hızlı model olay profili (MAC_MOTORU §11.1)
// ---------------------------------------------------------------------------
export const EVENT_PROFILE = {
  /** Maç başına sahiplik zinciri (iki takım). */
  chainsPerMatch: 180,
  chainsJitter: 6,
  /** Korner kaynakları (§7.13): blok 0.45, kurtarış 0.28, isabetsiz 0.05, şutsuz zincir 0.0205. */
  cornerFromBlock: 0.45, cornerFromSave: 0.28, cornerFromMiss: 0.05, cornerFromNonShotChain: 0.024,
  /** Korner sonrası şut olasılığı: 0.22 + 0.16·Q_corner (%25–35, §7.13); %60 kafa. */
  cornerShotBase: 0.22, cornerShotQuality: 0.16, cornerHeaderShare: 0.60,
  /** Faul (§7.11): zincir başına ≈ 0.92 faul fırsatı × P_foul. */
  foulOpportunitiesPerChain: 0.92,
  foul: { c: -2.0, aggression: 0.75, tackleIntensity: 0.55, dribbleEdge: 0.40, dribbleEdgeMean: 0.45, discipline: -0.70, refTolerance: -0.55, homeRefShift: -0.05 },
  /** K7 kart lojiti (merkezli, §7.11). */
  yellow: { c: -1.85, danger: 1.20, dangerMean: 0.20, cardTendency: 0.90, aggression: 0.70, strictness: 0.80, advantage: -0.60, advantageMean: 0.15, min: 0.02, max: 0.80 },
  dangerBeta: [1, 4] as const, // ort. 0.20
  advantageRate: 0.15,
  /**
   * Sarı kartlı oyuncunun temkini (tohum): faul olasılığı ×0.55, ikinci sarı olasılığı ×0.45.
   * Olmadan ikinci sarı ≈ 0.22/maç çıkıyordu (K7 kırmızı hedefi ≈ 0.07, bant 0.03–0.20).
   */
  bookedFoulScale: 0.55, bookedYellowScale: 0.45,
  directRedBase: 0.0010, directRedDogso: 8, directRedSevere: 6, dogsoDanger: 0.85, severeShare: 0.04,
  /** Penaltı ≈ 0.28/maç; takım payı λ oranıyla. */
  penaltiesPerMatch: 0.28,
  penalty: { c: 1.15, penalties: 0.50, composure: 0.25, reflexes: -0.55, oneOnOnes: -0.25, xg: 0.76, savedShareOfMisses: 0.65 },
  /** Ofsayt ≈ 3.8/maç → zincir başına 0.021; rakip hat yüksekliği ile ×(1 + 0.6·d). */
  offsidePerChain: 0.0265, offsideLineBoost: 0.6, // yalnız şutsuz/kornersiz zincirlerde değerlendirilir → ≈ 3.8/maç
  /** Maç içi sakatlık ≈ 0.06/takım-maç → oyuncu-10dk başına ≈ 6.1e-4 (yatkınlık/kondisyonla ölçeklenir). */
  injuryPerPlayerSlice: 0.00061,
  /** Değişiklik ≈ 4.5/takım (yedek varsa): 5 (%60), 4 (%30), 3 (%10). */
  substitutionCounts: [[5, 0.6], [4, 0.3], [3, 0.1]] as const,
  substitutionWindow: [46, 88] as const,
  /**
   * Yüksek top kazanımı: rakip zinciri başına 0.12·(1 + 0.45·d_pres·taze), taze = (FF − 0.7)/0.3.
   * Yorgunlukla sönümlenir; maç ortalamasında yüksek pres ≈ +%30–40 (K5; tests/engine/fatigue.test.ts).
   */
  highRecoveryBase: 0.12, highRecoveryPress: 0.45,
  /** Asistli gol payı. */
  assistShare: 0.72,
} as const;

/**
 * Şut atan oyuncu seçimi ağırlıkları (mevki). Forvet ≈ takım şutlarının %30'u (§7.9 yıldız örneği).
 */
export const SHOOTER_WEIGHT = { GK: 0, DC: 0.12, DL: 0.12, DR: 0.12, DM: 0.22, MC: 0.38, ML: 0.55, MR: 0.55, AMC: 0.75, ST: 1.25 } as const;
export const SHOOTER_HEADER_WEIGHT = { GK: 0, DC: 0.9, DL: 0.25, DR: 0.25, DM: 0.35, MC: 0.35, ML: 0.3, MR: 0.3, AMC: 0.35, ST: 1.0 } as const;
export const FOULER_WEIGHT = { GK: 0.05, DC: 1.0, DL: 0.9, DR: 0.9, DM: 1.2, MC: 1.0, ML: 0.8, MR: 0.8, AMC: 0.7, ST: 0.7 } as const;

/** Possession payı: 0.5 + 0.006·ΔG + 0.10·Δsabır·... (0.30–0.70 kırpılır). Tohum. */
export const POSSESSION = { perG: 0.006, homeShift: 0.01, min: 0.30, max: 0.70, pressShift: 0.04 } as const;

/** Oyuncu notu (§10.7 sadeleştirilmiş; hızlı modelde pas/müdahale ayrıntısı yok). */
export const RATING = {
  base: 6.0, goal: 0.85, assist: 0.5, shotOnTarget: 0.12, shotOff: -0.04, save: 0.22, conceded: -0.30,
  cleanSheetDefender: 0.35, concededDefender: -0.12, win: 0.30, loss: -0.30, yellow: -0.30, red: -1.5,
  noise: 0.35, min: 1, max: 10,
} as const;

/** Maç süresi (dk). */
export const MATCH_MINUTES = 90;
