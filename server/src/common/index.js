import * as D from 'shared/date.js'

/**
 *
 * @param {*} data
 * @param {String} message
 * @returns
 */
const ok = (data, message)=>({data, message, success:true})
/**
 *
 * @param {String} message
 * @param {*} data
 * @returns
 */
const err = (message, data)=>({data, message, success:false})

export { err, ok, D }

/**
 *
 */
export const assert = {
    hasText: (o, msg)=> {
        if(typeof(o) != 'string' || o.trim().length==0)
            throw msg || "参数不能为空"
    },
    isTrue: (o, msg)=> {
        if(o != true)
            throw msg || "表达式校验不通过"
    },
    isDBObj: (o, msg)=>{
        if(o && typeof(o)=='object' && o.id)    return
        throw msg || `数据对象不存在或有误`
    }
}

/**
 * 包裹文本
 * @param {String} text
 * @returns
 */
export const wrap = text=> `⌈${text}⌋`
