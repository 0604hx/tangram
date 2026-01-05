<!-- 图形 -->
<template>
    <img v-if="inited" mode="widthFix" :style="{ width, height }" :src />
    <view v-else :style="{ width, height }"/>
</template>

<script setup>
    import { useDataStore } from '@/store'
    import { toBase64 } from '@U'

    const props = defineProps({
        width: {type:String, default:"100%"},
        height:{type:String, default:"100%"},
        viewBox:{type:[Number, String], default:"0 0 250 250"},
        paths: {type:Array},
        strokeWidth:{type:Number, default:2},
        mask: {type:Boolean, default: true},
        maskColor: { type:String, default:"#333333" }
    })

    const dataStore = useDataStore()
    let inited = ref(false)
    let src = ""

    const draw = () => {
        let viewBox = typeof props.viewBox =='number'?`0 0 ${props.viewBox} ${props.viewBox}` : props.viewBox
        let svgs = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">`]
        props.paths.forEach((p, i)=> {
            // let { fill='#333333', stroke='#333333', id, data } = typeof p =='string'? { data: p } : p
            // svgs.push(`<path id="${id}" d="${data}" fill="${fill}" stroke="${stroke}" stroke-width="${props.strokeWidth}"/>`)
            svgs.push(`<path d="${p}" fill="${props.mask?props.maskColor:dataStore.config.pieceColors[i]}" stroke="${props.maskColor}" stroke-width="${props.mask? props.strokeWidth:0}"/>`)
        })
        svgs.push('</svg>')

        src = `data:image/svg+xml;base64,${toBase64(unescape(encodeURIComponent(svgs.join(""))))}`
        inited.value = true
    }

    watch(()=> props.mask, v=>{
        inited.value = false
        draw()
    })

    onMounted( draw )
</script>