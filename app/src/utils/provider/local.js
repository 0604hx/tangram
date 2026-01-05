/**
 * 基于 uni storage 的数据提供者
 */
import { initGraphs, Modes, randomText } from '@tangram/shared'

const WINS = "wins"
const GRAPHS = "graphs"

export const loadGraphs = (mode=Modes.CLASSIC)=>new Promise(ok=>{
    let ids = uni.getStorageSync(WINS)||[]

    initGraphs.forEach(g=> g.won = ids.includes(g.id))

    ok(initGraphs.filter(g=> g.mode == mode || (g.mode == null && mode==Modes.CLASSIC)))
})

/**
 * 加载本地个人图形
 * @returns {Promise<Array<import('@tangram/shared').Graph>>}
 */
export const loadMine = ()=> new Promise(ok=>{
    uni.getStorage({
        key: GRAPHS,
        success: ({ data })=>{
            let winIds = uni.getStorageSync(WINS)||[]
            data.forEach(g=> g.won = winIds.includes(g.id))

            ok(data)
        },
        fail: ()=> ok([])
    })
})

/**
 * 解锁某个图形
 * @param {String} id
 * @returns
 */
export const winGraph = id=>new Promise(ok=>{
    let ids = []
    try{
        ids = uni.getStorageSync(WINS)
    }catch(e){
    }

    if(!Array.isArray(ids))
        ids = []

    if(!ids.includes(id)){
        ids.push(id)

        uni.setStorageSync(WINS, ids)
    }
    ok()
})

/**
 * 保存图形
 * @param {Object} row
 * @returns
 */
export const saveGraph = row=> new Promise(ok=> {
    if(row == null || typeof(row) != 'object')
        return ok()

    if(!row.id)
        row.id = randomText(6)

    loadMine().then(rows=>{
        let index = rows.findIndex(r=>r.id==row.id)
        if(index > -1)
            rows[index] = row
        else
            rows.push(row)

        uni.setStorage({ key:GRAPHS, data: rows })

        ok(row.id)
    })
})

/**
 * 删除图形
 * @param {String} id
 * @returns
 */
export const removeGraph = id => new Promise(ok=> {
    loadMine().then(data=>{
        let index = data.findIndex(g=> g.id==id)
        if(index <= -1)
            return ok()

        data.splice(index, 1)

        uni.setStorageSync( GRAPHS, data )
        ok()
    })
})

/**
 * 获取指定的图形数据
 * @param {String} id
 * @param {Boolean} isMine
 */
export const getGraph = (id, isMine=false)=> new Promise(ok=>{
    if(isMine){
        loadMine().then(rows=> ok(rows.find(r=>r.id==id)))
    }
    else{
        ok(initGraphs.find(r=> r.id==id))
    }
})

export const cleanMineData = key=> new Promise(ok=>{
    uni.removeStorage({ key, data: null, success: ok })
})