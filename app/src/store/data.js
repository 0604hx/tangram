import { COLORS, TEXTURE } from '@tangram/shared'
import { defineStore } from 'pinia'
import { defaultProvider } from '../utils'

export const useDataStore = defineStore('data', {
    state:()=>({
        provider: defaultProvider,
        groupView: true,

        config: {
            grid: true,
            border: false,
            selectedMode: TEXTURE,
            autoSnap: true,
            pieceColors: COLORS
        }
    }),
    actions: {
        /**
         * 解锁图形
         * @param {String} id
         */
        won (id){
            console.debug(`玩家解锁图形`, id)
            if(this.winList.includes(id))
                return

            this.winList.push(id)
        }
    },
    unistorage: true
})