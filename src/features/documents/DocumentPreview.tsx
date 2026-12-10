import { calculateLineAmount, calculateTotals, DOCUMENT_TYPES, type DocumentDraft } from '../../domain/documents'
import { translate } from '../../i18n/store'

const englishTitles: Record<DocumentDraft['type'], string> = {
  QT: 'QUOTATION', PI: 'PROFORMA INVOICE', SC: 'SALES CONTRACT', CI: 'COMMERCIAL INVOICE', PL: 'PACKING LIST', CD: 'CUSTOMS DATA',
}

/** 单据内的文字跟随「单据语言」（zh / en / bilingual），而不是界面语言——单据是发给客户的。 */
function label(draft: DocumentDraft, chinese: string, english: string) {
  if (draft.language === 'en') return english
  if (draft.language === 'bilingual') return `${chinese} / ${english}`
  return chinese
}

/** 中英双语文案取自字典，保证与站点其它地方口径一致。 */
const dict = (key: string) => translate('zh', key)
const dictEn = (key: string) => translate('en', key)

export function DocumentPreview({ draft }: { draft: DocumentDraft }) {
  const type = DOCUMENT_TYPES.find((item) => item.code === draft.type)!
  const totals = calculateTotals(draft.items)
  const title = draft.language === 'zh' ? type.name : draft.language === 'en' ? englishTitles[draft.type] : `${type.name} / ${englishTitles[draft.type]}`
  const accent = draft.layout === 'classic' ? 'border-slate-900' : draft.layout === 'minimal' ? 'border-slate-300' : 'border-brand-600'

  const pending = (zh: string, en: string) => label(draft, zh, en)
  const colon = draft.language === 'zh' ? '：' : ': '
  const unitKg = label(draft, '千克', 'kg')
  const unitCbm = label(draft, '立方米', 'm³')

  return (
    <article data-testid="document-preview" id="document-print-area" className={`mx-auto min-h-[840px] w-full min-w-0 max-w-[760px] bg-white p-6 text-slate-900 shadow-soft sm:p-9 ${draft.layout === 'classic' ? 'font-serif' : ''}`}>
      <header className={`border-b-4 pb-5 ${accent}`}>
        <div className="flex items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            {draft.logo ? <img src={draft.logo} alt="Logo" className="mt-1 h-12 w-auto max-w-[160px] object-contain" /> : null}
            <div><p className="text-xs font-semibold tracking-[0.18em] text-brand-700">{draft.seller.companyName || pending('卖方企业名称', 'Seller name')}</p><h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2></div>
          </div>
          <div className="text-end text-[11px] leading-5 text-slate-500"><p>{label(draft, dict('doc.docNumber'), 'DOCUMENT NO.')}{colon}{draft.documentNumber}</p><p>{label(draft, dict('doc.issueDate'), 'DATE')}{colon}{draft.issueDate}</p></div>
        </div>
      </header>

      <section className="grid gap-5 border-b border-slate-200 py-5 sm:grid-cols-2">
        <div><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label(draft, dict('f.seller'), 'SELLER')}</p><p className="mt-2 text-sm font-semibold">{draft.seller.companyName || pending('待填写卖方名称', 'Seller name pending')}</p><p className="mt-1 whitespace-pre-line text-xs leading-5 text-slate-500">{draft.seller.address || pending('待填写卖方地址', 'Seller address pending')}{draft.seller.contact ? `\n${label(draft, dict('f.contact'), 'Contact')}: ${draft.seller.contact}` : ''}{draft.seller.email ? `\n${label(draft, dict('f.email'), 'Email')}: ${draft.seller.email}` : ''}</p></div>
        <div><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label(draft, dict('f.buyer'), 'BUYER')}</p><p className="mt-2 text-sm font-semibold">{draft.buyer.companyName || pending('待填写买方名称', 'Buyer name pending')}</p><p className="mt-1 whitespace-pre-line text-xs leading-5 text-slate-500">{draft.buyer.address || pending('待填写买方地址', 'Buyer address pending')}{draft.buyer.contact ? `\n${label(draft, dict('f.contact'), 'Contact')}: ${draft.buyer.contact}` : ''}{draft.buyer.email ? `\n${label(draft, dict('f.email'), 'Email')}: ${draft.buyer.email}` : ''}</p></div>
      </section>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-start text-[11px]">
          <thead><tr className="bg-slate-100 text-slate-600"><th className="p-2">{label(draft, `${dict('f.productName')} / ${dict('f.spec')}`, 'DESCRIPTION')}</th><th className="p-2 text-end">{label(draft, dict('f.qty'), 'QTY')}</th><th className="p-2 text-end">{label(draft, dict('f.unitPrice'), 'UNIT PRICE')}</th><th className="p-2 text-end">{label(draft, dict('f.amount'), 'AMOUNT')}</th><th className="p-2">{label(draft, dict('f.hsCode'), 'HS CODE')}</th></tr></thead>
          <tbody>{draft.items.map((item) => <tr key={item.id} className="border-b border-slate-100"><td className="p-2"><strong>{item.name || pending('待填写产品', 'Product pending')}</strong><br /><span className="text-slate-500">{item.specification}</span></td><td className="p-2 text-end">{item.quantity} {item.unit}</td><td className="p-2 text-end">{item.unitPrice.toFixed(2)}</td><td className="p-2 text-end font-semibold">{calculateLineAmount(item).toFixed(2)}</td><td className="p-2">{item.hsCode || '—'}</td></tr>)}</tbody>
          <tfoot><tr className="font-bold"><td className="p-2">{label(draft, dict('f.total'), 'TOTAL')}</td><td className="p-2 text-end">{totals.quantity}</td><td /><td className="p-2 text-end">{draft.trade.currency} {totals.amount.toFixed(2)}</td><td /></tr></tfoot>
        </table>
      </div>

      <section className="mt-6 grid gap-4 text-xs sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-4"><p className="font-bold">{label(draft, dict('doc.secTrade'), 'TRADE TERMS')}</p><dl className="mt-3 grid grid-cols-[76px_1fr] gap-y-2 text-slate-600"><dt>{label(draft, dict('f.incoterm'), 'Incoterm')}</dt><dd>{draft.trade.incoterm}</dd><dt>{label(draft, dict('f.paymentTerm'), 'Payment')}</dt><dd>{draft.trade.paymentTerm}</dd><dt>{label(draft, dict('f.deliveryTime'), 'Lead time')}</dt><dd>{draft.trade.deliveryTime}</dd><dt>{label(draft, dict('f.portOfDestination'), 'Destination')}</dt><dd>{draft.trade.portOfDestination || pending('待填写', 'Pending')}</dd></dl></div>
        <div className="rounded-lg border border-slate-200 p-4"><p className="font-bold">{label(draft, '装运与统计', 'SHIPMENT')}</p><dl className="mt-3 grid grid-cols-[76px_1fr] gap-y-2 text-slate-600"><dt>{label(draft, dict('f.cartons'), 'Cartons')}</dt><dd>{totals.cartons}</dd><dt>{label(draft, dict('f.netWeight'), 'N.W.')}</dt><dd>{totals.netWeight} {unitKg}</dd><dt>{label(draft, dict('f.grossWeight'), 'G.W.')}</dt><dd>{totals.grossWeight} {unitKg}</dd><dt>{label(draft, dict('f.volume'), 'Volume')}</dt><dd>{totals.volume} {unitCbm}</dd></dl></div>
      </section>

      <section className="mt-5 border-t border-slate-200 pt-4 text-[11px] leading-5 text-slate-500"><p><strong className="text-slate-700">{label(draft, '银行资料', 'BANK DETAILS')}{colon}</strong>{draft.settlement.bankName || pending('待填写', 'Pending')} · {draft.settlement.accountName || pending('待填写账户名称', 'Account name pending')} · {draft.settlement.swift || pending('待填写 SWIFT', 'SWIFT pending')}</p><p className="mt-2"><strong className="text-slate-700">{label(draft, dict('f.remarks'), 'REMARKS')}{colon}</strong>{draft.notes}</p></section>
    </article>
  )
}
