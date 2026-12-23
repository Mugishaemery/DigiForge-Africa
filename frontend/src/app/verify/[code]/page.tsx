'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { PageShell } from '@/components/ui';
import { useLocalize, useT } from '@/lib/i18n';
import { useVerifyQuery } from '@/store/api';

export default function VerifyPage() {
  const t = useT();
  const loc = useLocalize();
  const { code } = useParams<{ code: string }>();
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const isSample = code?.toUpperCase() === 'DF-FORGE26';
  const { data: apiData, isLoading, isError } = useVerifyQuery(code, { skip: isSample });

  const data = isSample
    ? {
        skill: 'Phishing Detection',
        student: 'Sample Student',
        academy: 'Cybersecurity & Digital Citizenship',
        evidence: 'Spotted 5 of 5 red flags and chose the safe response.',
        score: 100,
        achievedAt: '2026-12-01T10:00:00.000Z',
        mission: 'Spot the Phishing Message',
        verifyCode: 'DF-FORGE26',
      }
    : apiData;

  useEffect(() => {
    if (!code) return;
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || (typeof window !== 'undefined' && !window.location.hostname.includes('localhost') ? window.location.origin : 'https://vercel.app');
    const verifyUrl = `${baseUrl}/verify/${code}`;
    QRCode.toDataURL(verifyUrl, { width: 160, margin: 1, color: { dark: '#0D1B2A', light: '#FFFFFF' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [code]);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy verification URL', window.location.href);
    }
  }
  function downloadCertificate() {
    if (!data) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 980;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1400, 980);
    ctx.strokeStyle = '#0D1B2A';
    ctx.lineWidth = 14;
    ctx.strokeRect(36, 36, 1328, 908);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.strokeRect(56, 56, 1288, 868);

    ctx.fillStyle = '#0D1B2A';
    ctx.fillRect(58, 58, 1284, 150);
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DIGIFORGE AFRICA · PROOF OF PRACTICAL COMPETENCE', 700, 118);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('CERTIFICATE OF VERIFIED SKILL', 700, 174);

    ctx.fillStyle = '#475569';
    ctx.font = '24px sans-serif';
    ctx.fillText('This certifies that', 700, 280);
    ctx.fillStyle = '#0D1B2A';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(data.student, 700, 350);

    ctx.fillStyle = '#475569';
    ctx.font = '24px sans-serif';
    ctx.fillText('has demonstrated verified practical proficiency in', 700, 428);
    ctx.fillStyle = '#1D4ED8';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(data.skill, 700, 490);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`Academy: ${loc(data.academy)}  ·  Assessment Score: ${data.score}%`, 700, 540);

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(190, 575, 1020, 105);
    ctx.fillStyle = '#1E293B';
    ctx.font = '21px sans-serif';
    ctx.fillText(`Mission: ${loc(data.mission)}`, 700, 616);
    ctx.fillStyle = '#475569';
    ctx.font = '19px sans-serif';
    ctx.fillText(data.evidence.slice(0, 95), 700, 652);

    const issued = new Date(data.achievedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0D1B2A';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`{t('verify.date')}: ${issued}`, 140, 805);

    ctx.beginPath();
    ctx.arc(620, 805, 52, 0, Math.PI * 2);
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#F59E0B';
    ctx.stroke();
    ctx.fillStyle = '#0D1B2A';
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`${data.score}%`, 620, 802);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('VERIFIED', 620, 824);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0D1B2A';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`ID: ${data.verifyCode}`, 1110, 805);
    ctx.fillStyle = '#475569';
    ctx.font = '17px sans-serif';
    ctx.fillText('Scan QR to verify', 1110, 838);

    const finishExport = () => {
      const link = document.createElement('a');
      link.download = `DigiForge-Certificate-${data.verifyCode}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    if (qrDataUrl) {
      const img = new Image();
      img.onload = () => { ctx.drawImage(img, 1130, 740, 130, 130); finishExport(); };
      img.onerror = finishExport;
      img.src = qrDataUrl;
    } else {
      finishExport();
    }
  }
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl">
        <div className="print-hidden flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-3xl font-extrabold">{t('verify.title')}</h1>
            <p className="mt-1 text-sm text-ink-soft">{t('verify.sub')}</p>
          </div>
          <Link href="/" className="text-sm font-bold text-blueprint underline">← {t('verify.back')}</Link>
        </div>

        {!isSample && isLoading && <div className="card mt-6 text-sm text-ink-soft">Verifying credential record...</div>}
        {!isSample && isError && (
          <div role="alert" className="card-stamp mt-6 border-brick bg-brick-light">
            <p className="text-lg font-extrabold text-brick">Credential not found</p>
            <p className="mt-1 text-sm text-ink">No verified DigiForge record matches <span className="font-mono font-bold">{code}</span>.</p>
          </div>
        )}

        {data && (
          <>
            <article id="certificate-card" className="mt-6 rounded-lg border-4 border-ink bg-white p-2 shadow-stamp">
              <div className="rounded border-2 border-forge-gold bg-white">
                <header className="bg-brand-navy px-6 py-5 text-center text-white">
                  <p className="text-xs font-bold tracking-wider text-forge-gold">
                    DIGIFORGE AFRICA · {isSample ? 'SAMPLE CREDENTIAL PREVIEW' : 'OFFICIAL PROOF OF COMPETENCE'}
                  </p>
                  <h2 className="mt-1 text-2xl font-black sm:text-3xl">Certificate of Verified Skill</h2>
                </header>

                <div className="px-6 py-8 text-center">
                  <p className="text-sm text-ink-soft">This certifies that</p>
                  <p className="mt-2 inline-block border-b-2 border-ink/25 px-6 pb-1 text-3xl font-black text-ink">{data.student}</p>
                  <p className="mt-4 text-sm text-ink-soft">has demonstrated verified practical proficiency in</p>
                  <h3 className="mt-1 text-2xl font-extrabold text-blueprint sm:text-3xl">{data.skill}</h3>
                  <p className="mt-1 text-sm font-bold text-ink-soft">{data.academy}</p>

                  <div className="mx-auto mt-6 max-w-lg rounded-md border border-ink/15 bg-paper p-4 text-left">
                    <p className="text-xs font-bold text-ink-soft">{t('verify.mission')}: <span className="text-ink">{data.mission}</span></p>
                    <p className="mt-1 text-sm text-ink">{data.evidence}</p>
                  </div>

                  <div className="mt-8 grid grid-cols-1 items-center gap-4 border-t border-ink/15 pt-6 sm:grid-cols-3">
                    <div className="text-center sm:text-left">
                      <p className="text-xs font-bold text-ink-soft">Date Issued</p>
                      <p className="text-sm font-bold text-ink">
                        {new Date(data.achievedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border-4 border-forge-gold bg-sun-light text-center">
                      <div>
                        <p className="text-lg font-black leading-none text-ink">{data.score}%</p>
                        <p className="mt-0.5 text-[10px] font-extrabold text-ink-soft">VERIFIED</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:justify-end">
                      <div className="text-center sm:text-right">
                        <p className="text-xs font-bold text-ink-soft">Credential ID</p>
                        <p className="font-mono text-sm font-extrabold text-ink">{data.verifyCode}</p>
                        <p className="text-[11px] text-ink-faint">Scan to verify</p>
                      </div>
                      {qrDataUrl && <img src={qrDataUrl} alt={`QR code for ${data.verifyCode}`} className="h-16 w-16 rounded border border-ink/20 bg-white p-0.5" />}
                    </div>
                  </div>
                </div>
              </div>
            </article>

            <div className="print-hidden mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-faint">Tamper-evident record · Publicly verifiable</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={copyUrl} className="btn-ghost !px-3 !py-1.5 text-xs">{copied ? t('passport.copied') : t('passport.copyLink')}</button>
                <button type="button" onClick={() => window.print()} className="btn-ghost !px-3 !py-1.5 text-xs">{t('verify.print')}</button>
                <button type="button" onClick={downloadCertificate} className="btn-primary !px-3 !py-1.5 text-xs">{t('verify.download')}</button>
              </div>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
