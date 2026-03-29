export type BroadcastTemplateKey = 'template1' | 'template2' | 'template3'

export type BroadcastStep = 'template' | 'field' | 'confirm'

export interface BroadcastState {
  step: BroadcastStep
  templateKey: BroadcastTemplateKey
  template: string
  fields: Record<string, string>
  fieldKeys: string[]
  currentFieldIndex: number
  preview: string
}
