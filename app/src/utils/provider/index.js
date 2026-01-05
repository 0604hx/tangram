/**
 * 业务功能模块
 */
import { initGraphs, Modes, randomText } from '@tangram/shared'
import * as Local from './local'
import * as Remote from './remote'

export const defaultProvider = "local"

let providers = {
    local   : Local,
    remote  : Remote
}

let provider = defaultProvider


/**
 * 切换数据源
 * @param {String} p
 */
export const changeProvider = p=> {
    if(p in providers && provider != p){
        provider = p
        console.debug(`数据提供源变更为`, provider)
    }
}

/**
 * 加载官方图形
 * @param {Number} mode
 * @returns
 */
export const loadGraphs = (mode=Modes.CLASSIC)=> providers[provider].loadGraphs(mode)

/**
 * 加载个人图形
 * @returns {Promise<Array<import('@tangram/shared').Graph>>}
 */
export const loadMine = ()=> providers[provider].loadMine()

/**
 * 解锁某个图形
 * @param {String} id
 * @returns
 */
export const winGraph = id=> providers[provider].winGraph(id)

/**
 * 保存图形
 * @param {Object} row
 * @returns
 */
export const saveGraph = row=> providers[provider].saveGraph(row)

/**
 * 删除图形
 * @param {String} id
 * @returns
 */
export const removeGraph = id => providers[provider].removeGraph(id)

/**
 * 获取指定的图形数据
 * @param {String} id
 * @param {Boolean} isMine
 */
export const getGraph = (id, isMine=false)=> providers[provider].getGraph(id, isMine)

/**
 *
 * @param {String} key
 * @returns
 */
export const cleanMineData = key=> providers[provider].cleanMineData(key)