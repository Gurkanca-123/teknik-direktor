import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { createManagementState } from '../../src/sim/world/management/objectives';
import { homeScreen } from '../../src/ui/screens/home';
import { managementPanel } from '../../src/ui/screens/management-view';
import { managementScreen } from '../../src/ui/screens/management-screen';
import { settingsScreen } from '../../src/ui/screens/settings';

function managed() {
  const data = makeCareer();
  const club = data.world.clubs[0]!;
  data.career = { ...data.career!, userClubId: club.id, calendarWeek: 3, dayOfWeek: 1,
    management: createManagementState(club, data.world.leagues[0]!, 1, data.world.clubs, data.players) };
  return data;
}

describe('ana sayfa hiyerarşisi ve menü ekranları', () => {
  it('önemli dört bilgi en üstte büyük karolarda, ikincil kartlar ayrı ve kompakt bölümde', () => {
    const html = homeScreen(managed());
    const kpis = html.indexOf('class="home-kpis"');
    const secondary = html.indexOf('home-secondary');
    expect(kpis).toBeGreaterThan(0);
    expect(kpis).toBeLessThan(html.indexOf('data-next-match'));
    expect(html.match(/class="kpi-tile/g)).toHaveLength(4);
    for (const label of ['Sıradaki maç', 'Yönetim güveni', 'Kasa', 'Sakat / cezalı']) {
      expect(html).toContain(label);
    }
    expect(html.indexOf('data-management-panel')).toBeLessThan(secondary);
    expect(html.indexOf('Gelen kutusu')).toBeGreaterThan(secondary);
  });

  it('hızlı aksiyonlar: antrenman odağı, en yakın biten sözleşme, transfer pazarı', () => {
    const data = managed();
    const html = homeScreen(data);
    const start = html.indexOf('class="quick-actions"');
    const strip = html.slice(start, html.indexOf('</nav>', start));
    expect(strip).toContain('HIZLI AKSİYONLAR');
    expect(strip).toContain('data-page="training" data-focus-target="#training-focus"');
    expect(strip).toMatch(/data-player="[^"]+" data-open-contract="1"><b>Sözleşme uzat<\/b>/);
    expect(strip).toContain('data-page="transfer" data-transfer-open="market"');
    expect(html.indexOf('quick-actions')).toBeLessThan(html.indexOf('home-secondary'));
  });

  it('yönetim kartı kısa; uzun açıklamalar yönetim ekranına taşındı', () => {
    const data = managed();
    const panel = managementPanel(data);
    expect(panel).not.toContain('Son etken');
    expect(panel).not.toContain('henüz lig maçı yok');
    expect(panel).toContain('Hedef:');
    expect(panel).toContain('data-page="management"');
    const text = panel.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    expect(text.length).toBeLessThan(160);
    const screen = managementScreen(data);
    expect(screen).toContain('Sezon hedefi');
    expect(screen).toContain('Biten sözleşmeler');
    expect(screen).toContain('görev sona erer');
  });

  it('ayarlar ekranı kayıt yuvalarını ve maç geri bildirimi tercihlerini (ses varsayılan kapalı) sunar', () => {
    const html = settingsScreen(managed());
    expect(html).toContain('data-save="1"');
    expect(html).toMatch(/data-pref="sound" >/);
    expect(html).toMatch(/data-pref="vibrate" checked/);
  });
});
