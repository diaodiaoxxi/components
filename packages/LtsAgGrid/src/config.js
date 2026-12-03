import localforage from 'localforage'
let CONFIG = null
const VERSION = '1.0'
const DEFAULT_NAME = '__lts-ag-grid__'
/**
 * 全局配置组件
 * @param {import('./typeDefs').LtsAgGridGlobalOptions} options
 */
export function config(options = {}) {
  const { bizName = 'default', getUserId = () => 'anonymous', locale } = options
  const storage =
    options.storage ??
    localforage.createInstance({
      version: VERSION,
      name: DEFAULT_NAME,
      storeName: bizName,
    })
  CONFIG = {
    bizName,
    getUserId,
    storage,
    locale,
  }
}

export function getConfig() {
  if (!CONFIG) {
    config()
  }
  return CONFIG
}
