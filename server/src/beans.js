import { z } from 'zod'
import { BOX_SIZE, Modes } from '@tangram/shared'

export class AuthBean {
    id      = 0
    name    = ""
    ip      = undefined //IP地址
    boss    = false   //是否管理员

    constructor(id=0,name="",ip=undefined, boss=false){
        this.id     = id
        this.name   = name
        this.ip     = ip
        this.boss   = boss == true
    }

    /**
     *
     * @param {Number} id
     * @param {String} ip
     * @returns
     */
    static simple = (id, ip, boss)=>({id, ip, boss})

    get fullName(){
        return `${this.name}(${this.id})`
    }

    hasRole (...role){
        return role.some(r=>this.roles.includes(r))
    }
}

/**
 * 建表语句，请以 CREATE TABLE IF NOT EXISTS 开头
 */
export const tableSchemas = [
    `CREATE TABLE IF NOT EXISTS user (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT DEFAULT NULL,
        addOn INTEGER
    );`,
    `CREATE TABLE IF NOT EXISTS graph (
        id TEXT PRIMARY KEY NOT NULL,
        mode INTEGER DEFAULT ${Modes.CLASSIC},
        name TEXT DEFAULT NULL,
        category TEXT DEFAULT NULL,
        hot INTEGER DEFAULT 0,
        liked INTEGER DEFAULT 0,
        addOn INTEGER
    );`,
    `CREATE TABLE IF NOT EXISTS graphPersonal (
        id TEXT PRIMARY KEY NOT NULL,
        mode INTEGER DEFAULT ${Modes.CLASSIC},
        name TEXT DEFAULT NULL,
        category TEXT DEFAULT NULL,
        uid TEXT DEFAULT NULL,
        hot INTEGER DEFAULT 0,
        liked INTEGER DEFAULT 0,
        addOn INTEGER
    );`,
    `CREATE TABLE IF NOT EXISTS graphData (
        id TEXT PRIMARY KEY NOT NULL,
        box INTEGER DEFAULT ${BOX_SIZE},
        pieces TEXT DEFAULT NULL,
        paths TEXT DEFAULT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS record (
        id TEXT PRIMARY KEY NOT NULL,
        uid TEXT DEFAULT NULL,
        gid TEXT DEFAULT NULL,
        used INTEGER DEFAULT NULL,
        addOn INTEGER
    );`
]
export const otherSqls = [
]

/**
 * ID为数字的通用对象
 */
const IdNumber = z.object({
    id: z.number().default(null)
})
/**
 * ID为字符串的通用对象
 */
const IdString = z.object({
    /**编号 */
    id: z.string().default(null)
})
/**
 * ID + addOn 组合
 */
const IdAndTime = IdString.extend({
    addOn: z.number().default(null)
})
/**
 * ID（数字）+ addON 组合
 */
const IdNumAndTime = IdNumber.extend({
    addOn: z.number().default(null)
})

/**
 * ID + name + addON 组合
 */
const IdAndName = IdAndTime.extend({
    /**名称 */
    name: z.string().default(null)
})

export const User = IdAndName.extend({})

export const Graph = IdAndName.extend({
    mode: z.number().default(Modes.CLASSIC),
    /**分类（如形状、动物） */
    category: z.string().default(null),
    /**热度 */
    hot: z.number().default(0),
    /**喜欢 */
    liked: z.number().default(0),
})

/**
 * 个人自建的图形
 */
export const PersonalGraph = Graph.extend({
    uid: z.string().default(null)
})

export const GraphData = IdString.extend({
    box: z.number().default(BOX_SIZE),
    pieces: z.string().default(null),
    paths: z.string().default(null)
})

export const Record = IdNumAndTime.extend({
    uid: z.string().default(null),
    /**关联的图形ID */
    gid: z.string().default(null),
    /**游戏耗时 */
    used: z.number().default(null)
})

/**
 * @typedef {z.infer<typeof User>} UserType
 * @typedef {z.infer<typeof Graph>} GraphType
 * @typedef {z.infer<typeof GraphData>} GraphDataType
 * @typedef {z.infer<typeof Record>} RecordType
 */