export * from './types'

export * from './date'
export * from './const.js'
export * from './init'

const charset = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

export const randomText = (length=10)=>{
    if (!Number.isInteger(length) || length <= 0)
        return null

    const result = [];
    for (let i = 0; i < length; i++) {
        result.push(charset[Math.floor(Math.random() * charset.length)])
    }
    return result.join('')
}
