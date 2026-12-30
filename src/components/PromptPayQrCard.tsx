import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, ExternalLink, MessageCircle, QrCode, ShieldCheck } from 'lucide-react';
import { formatThb } from '../data/soaps';
import { useLanguage } from '../data/i18n';
import {
  buildConciergeOrderMessage,
  buildInstagramConciergeUrl,
  buildLineConciergeUrl,
  DEFAULT_INSTAGRAM_HANDLE,
  DEFAULT_LINE_OA_ID,
  DEFAULT_PROMPTPAY_MERCHANT_NAME,
  DEFAULT_PROMPTPAY_TARGET,
  generatePromptPayPayload,
  normalizePromptPayTarget,
  type ConciergeOrderSummary,
} from '../utils/promptPay';

interface PromptPayQrCardProps {
  amountThb: number;
  accentHex: string;
  accentTextHex?: string;
  orderSummary?: ConciergeOrderSummary;
  compact?: boolean;
}

export const PromptPayQrCard: React.FC<PromptPayQrCardProps> = ({
  amountThb,
  accentHex,
  accentTextHex = '#FFFFFF',
  orderSummary,
  compact = false,
}) => {
  const { lang } = useLanguage();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const promptPayTarget =
    (import.meta.env?.VITE_PROMPTPAY_ID as string | undefined)?.trim() ||
    DEFAULT_PROMPTPAY_TARGET;
  const lineOaId =
    (import.meta.env?.VITE_LINE_OA_ID as string | undefined)?.trim() ||
    DEFAULT_LINE_OA_ID;
  const igHandle =
    (import.meta.env?.VITE_INSTAGRAM_HANDLE as string | undefined)?.trim() ||
    DEFAULT_INSTAGRAM_HANDLE;

  const normalizedTarget = useMemo(
    () => normalizePromptPayTarget(promptPayTarget),
    [promptPayTarget],
  );

  const emvPayload = useMemo(
    () => generatePromptPayPayload({ target: promptPayTarget, amountThb }),
    [promptPayTarget, amountThb],
  );

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(emvPayload, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: compact ? 184 : 224,
      color: {
        dark: '#141110',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [emvPayload, compact]);

  const conciergeMessage = useMemo(() => {
    if (orderSummary) {
      return buildConciergeOrderMessage(orderSummary, lang);
    }
    return lang === 'th'
      ? `สอบถาม/ยืนยันการโอน PromptPay GentleBubble by AR ยอดรวม ${formatThb(amountThb)} THB`
      : `GentleBubble by AR PromptPay Confirmation — Total ${formatThb(amountThb)} THB`;
  }, [orderSummary, lang, amountThb]);

  const lineUrl = useMemo(
    () => buildLineConciergeUrl(conciergeMessage, lineOaId),
    [conciergeMessage, lineOaId],
  );
  const igUrl = useMemo(() => buildInstagramConciergeUrl(igHandle), [igHandle]);

  const handleCopySummary = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(conciergeMessage);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      data-testid="promptpay-qr-card"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
    >
      {/* Official Thai PromptPay Header Bar */}
      <div
        className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-white"
        style={{ background: 'linear-gradient(135deg, #0E3A66 0%, #16568F 100%)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <QrCode className="w-4 h-4 shrink-0 text-[#F4D284]" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wide uppercase truncate">
              Thai QR Payment · PromptPay
            </p>
            <p className="text-[10px] text-white/80 truncate">{DEFAULT_PROMPTPAY_MERCHANT_NAME}</p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-bold tabular-figures shrink-0">
          {formatThb(amountThb)}
        </span>
      </div>

      <div className="p-3.5 space-y-3">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="p-2.5 rounded-xl bg-white border border-black/10 shadow-sm">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={
                  lang === 'th'
                    ? `คิวอาร์โค้ดพร้อมเพย์ยอด ${formatThb(amountThb)}`
                    : `Thai PromptPay QR Code for ${formatThb(amountThb)}`
                }
                width={compact ? 168 : 196}
                height={compact ? 168 : 196}
                className="block rounded"
              />
            ) : (
              <div className="w-40 h-40 flex items-center justify-center text-xs text-neutral-500">
                QR
              </div>
            )}
          </div>

          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[var(--ink)] tabular-figures">
              {lang === 'th' ? 'ยอดชำระตรงตามบิล:' : 'Exact PromptPay Amount:'}{' '}
              <span style={{ color: accentHex }}>{formatThb(amountThb)} THB</span>
            </p>
            <p className="text-[11px] text-[var(--muted)] font-mono">
              PromptPay ID: {normalizedTarget.displayMasked}
            </p>
            <p className="text-[10.5px] text-[var(--muted)] inline-flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3 shrink-0" style={{ color: accentHex }} />
              <span>
                {lang === 'th'
                  ? 'สแกนได้ทุกแอปธนาคารไทย แล้วส่งสลิปผ่าน LINE หรือ IG'
                  : 'Scan with any Thai banking app, then send slip via LINE or IG'}
              </span>
            </p>
          </div>
        </div>

        {/* Concierge Confirmation Actions */}
        <div className="space-y-2 pt-2 border-t border-[var(--border)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <a
              href={lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="concierge-line-link"
              className="h-9 px-3 rounded-xl bg-[#06C755] hover:bg-[#05B34C] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'th' ? 'ส่งสลิปทาง LINE OA' : 'Confirm on LINE OA'}</span>
              <ExternalLink className="w-3 h-3 shrink-0 opacity-85" />
            </a>

            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="concierge-ig-link"
              className="h-9 px-3 rounded-xl text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                background: 'linear-gradient(135deg, #C13584 0%, #E1306C 55%, #F56040 100%)',
              }}
            >
              <span>{lang === 'th' ? 'ส่งสลิปทาง IG DM' : 'Confirm on IG DM'}</span>
              <ExternalLink className="w-3 h-3 shrink-0 opacity-85" />
            </a>
          </div>

          <button
            type="button"
            data-testid="copy-order-summary-btn"
            onClick={handleCopySummary}
            className="w-full h-8 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface-card)] hover:border-[var(--ink)]/35 text-[11px] font-semibold text-[var(--ink)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" style={{ color: accentHex }} />
                <span>
                  {lang === 'th'
                    ? 'คัดลอกรายละเอียดคำสั่งซื้อแล้ว วางส่งใน LINE / IG ได้เลย'
                    : 'Order details copied — ready to paste in LINE or IG'}
                </span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[var(--muted)]" />
                <span>
                  {lang === 'th'
                    ? 'คัดลอกรายละเอียดคำสั่งซื้อและข้อความสลักชื่อ'
                    : 'Copy Order & Engraving Details for Slip'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
