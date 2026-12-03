import './typeDefs'
import { PropertyKeys } from '@ag-grid-community/core'

export function getAgGridProps() {
  return PropertyKeys.ALL_PROPERTIES.reduce((acc, cur) => {
    acc[cur] = {}
    return acc
  }, {})
}
