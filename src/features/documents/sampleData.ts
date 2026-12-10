import { createEmptyDraft, type DocumentDraft } from '../../domain/documents'
import { getLocale, translate } from '../../i18n/store'

/**
 * 示例报价单（完全虚构，仅用于演示单据生成流程）。
 * 名称、邮箱、电话、税号均带「示例」标识，避免与真实企业混淆。
 * 文案随界面语言切换，示例单据的语言也跟着走。
 */
export function createSampleQuotationDraft(): DocumentDraft {
  const base = createEmptyDraft('QT')
  const locale = getLocale()
  const t = (key: string) => translate(locale, key)

  return {
    ...base,
    documentNumber: 'QT-20260830-001',
    issueDate: '2026-08-30',
    seller: {
      companyName: t('sample.sellerCompany'),
      address: t('sample.sellerAddress'),
      contact: t('sample.sellerContact'),
      phone: '0757-8888 6666',
      email: 'sales@example-demo.com',
      taxId: '91440606EXAMPLE0001',
      country: t('sample.sellerCountry'),
    },
    buyer: {
      companyName: t('sample.buyerCompany'),
      address: t('sample.buyerAddress'),
      contact: t('sample.buyerContact'),
      phone: '+1-310-555-0142',
      email: 'purchase@example-demo.com',
      taxId: 'US-EIN-00-0000000',
      country: t('sample.buyerCountry'),
    },
    items: [
      {
        id: 'sample-item-1',
        name: t('sample.itemName'),
        specification: t('sample.itemSpec'),
        quantity: 500,
        unit: t('sample.itemUnit'),
        unitPrice: 12.5,
        cartons: 50,
        netWeight: 4.2,
        grossWeight: 5.0,
        volume: 0.04,
        hsCode: '940179',
        declarationElements: t('sample.itemDeclaration'),
      },
    ],
    trade: {
      country: t('sample.buyerCountry'),
      incoterm: t('sample.incoterm'),
      paymentTerm: t('sample.payment'),
      currency: t('dd.currency'),
      deliveryTime: t('sample.delivery'),
      portOfLoading: t('sample.pol'),
      portOfDestination: t('sample.pod'),
      validity: t('sample.validity'),
    },
    settlement: {
      bankName: t('sample.bank'),
      accountName: t('sample.sellerCompany'),
      accountNumber: '6225 8801 0000 0000',
      bankAddress: t('sample.bankAddress'),
      swift: 'EXMPUS33XXX',
      transportMode: t('sample.transport'),
      customsPort: t('sample.customs'),
      marks: t('sample.marks'),
    },
    notes: t('sample.notes'),
    language: locale === 'zh' ? 'zh' : 'en',
    layout: 'modern',
    updatedAt: new Date().toISOString(),
    reviewFields: [],
    logo: '',
  }
}
