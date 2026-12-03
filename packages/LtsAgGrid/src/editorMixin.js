import { Events } from '@ag-grid-community/core'
/**
 * TODO
 */
export function editorMixin(EditorClass, changeEventEmitterProperty, eventName) {
  class LtsEditor extends EditorClass {
    onValueChanged(fn) {
      const handler = () => {
        fn(this.getValue())
      }
      this[changeEventEmitterProperty].addEventListener(eventName ?? Events.EVENT_FIELD_VALUE_CHANGED, handler)
      return () => {
        this[changeEventEmitterProperty].removeEventListener(eventName ?? Events.EVENT_FIELD_VALUE_CHANGED, handler)
      }
    }
  }
  return LtsEditor
}
