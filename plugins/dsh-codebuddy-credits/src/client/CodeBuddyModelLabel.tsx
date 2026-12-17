
import { useSyncExternalStore } from 'react'
import { Tag } from '@deepseek-ai/dsh-client-ui-primitives'
import { PROVIDER_ID } from '../constants.js'
import { getModelFacts, subscribeModelFacts } from './model-facts.js'
import { modelFactsParts } from './format.js'
import { CCB_CLASS } from './styles.js'
import { CodeBuddyMark } from './CodeBuddyMark.js'
import { showsProviderMark } from './provider-mark.js'


type BadgeText = string | { readonly en: string; readonly [locale: string]: string }


export interface ModelLabelInjected {

  readonly resolveText: (text: BadgeText) => string

  readonly subscribeLocale: (listener: () => void) => () => void

  readonly localeRevision: () => number
}


export interface CodeBuddyModelLabelProps extends Partial<ModelLabelInjected> {
  readonly provider?: { readonly id: string; readonly name: string }
  readonly model?: {
    readonly id: string
    readonly name: string
    readonly badge?: { readonly text: BadgeText; readonly tone: 'neutral' | 'info' | 'success' | 'warning' }
  }
  readonly placement?: 'trigger' | 'menu' | 'option'
  readonly selected?: boolean
}


function fallbackText(text: BadgeText): string {
  return typeof text === 'string' ? text : text.en
}


export function CodeBuddyModelLabel(props: CodeBuddyModelLabelProps): React.ReactNode {
  const subscribeLocale = props.subscribeLocale ?? (() => () => {})
  const localeRevision = props.localeRevision ?? (() => 0)

  useSyncExternalStore(subscribeLocale, localeRevision)
  const factsByModel = useSyncExternalStore(subscribeModelFacts, getModelFacts)
  const providerId = props.provider?.id ?? ''
  const modelId = props.model?.id ?? ''
  const name = props.model?.name ?? ''
  if (name === '') return null
  const badge = props.model?.badge



  const badgeText = badge === undefined ? undefined : (props.resolveText ?? fallbackText)(badge.text)
  const badgeTone = badge === undefined ? 'info' as const : badge.tone
  const showProviderMark = showsProviderMark(providerId, props.placement ?? 'menu')
  const tag = badgeText === undefined
    ? null
    : <Tag tone={badgeTone} className={CCB_CLASS.modelLabelBadge}>{badgeText}</Tag>

  const badgeBeforeName = props.placement === 'trigger'
  const isTrigger = props.placement === 'trigger'
  const facts = providerId === PROVIDER_ID
    ? modelFactsParts(factsByModel.get(modelId))
    : undefined
  const hasFacts = facts !== undefined
    && (facts.credits !== undefined || facts.capacity !== undefined)
  const labelClass = [
    CCB_CLASS.modelLabel,
    !isTrigger && hasFacts ? CCB_CLASS.modelLabelWide : '',
    isTrigger && hasFacts ? CCB_CLASS.modelLabelTrigger : '',
  ].filter(part => part !== '').join(' ')
  return (
    <span className={labelClass}>
      {showProviderMark ? (
        <span className={CCB_CLASS.modelLabelMark}>
          <CodeBuddyMark size={14} />
        </span>
      ) : null}
      {badgeBeforeName && tag !== null ? <>{tag}{' '}</> : null}
      <span className={CCB_CLASS.modelLabelName}>{name}</span>
      {!badgeBeforeName && tag !== null ? <>{' '}{tag}</> : null}
      {!hasFacts ? null : (
        <span className={isTrigger ? `${CCB_CLASS.modelLabelFacts} ${CCB_CLASS.modelLabelFactsTrigger}` : CCB_CLASS.modelLabelFacts}>
          {facts.credits === undefined ? null : <Tag tone="info" className={`${CCB_CLASS.factTag} ${CCB_CLASS.factCredits}`}>{facts.credits}</Tag>}
          {facts.capacity === undefined ? null : <Tag tone="neutral" className={`${CCB_CLASS.factTag} ${CCB_CLASS.factCapacity}`}>{facts.capacity}</Tag>}
        </span>
      )}
    </span>
  )
}
