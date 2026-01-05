<template>
    <Layout title="设置">
        <wd-card custom-class="p0">
            <wd-cell-group border title="通用配置" custom-class="mini">
                <wd-cell title="主题色" clickable center label="按钮、导航栏、开关等" @click="themePop.show=true" :title-width="width">
                    <wd-tag type="primary" size="small" :round="false" custom-style="padding: 8px 16px"></wd-tag>
                </wd-cell>
                <wd-picker :columns="providers" label="数据源" v-model="dataStore.provider" />
            </wd-cell-group>
        </wd-card>

        <wd-card custom-class="p0">
            <wd-cell-group border title="七巧板设置" custom-class="mini">
                <wd-cell title="板块配色" clickable center label="" @click="colorPop.show=true" :title-width="width">
                    <wd-grid :column="7" custom-style="--wot-grid-item-padding:0px;">
                        <wd-grid-item v-for="item in dataStore.config.pieceColors" use-icon-slot>
                            <template #icon><view :style="{ width: '24px', height:'24px', borderRadius: `4px`, background: item}" /></template>
                        </wd-grid-item>
                    </wd-grid>
                </wd-cell>
                <wd-picker :columns="selectModes" label="高亮模式" v-model="dataStore.config.selectedMode" />
                <wd-cell title="显示网格线" clickable center :title-width="width">
                    <wd-switch v-model="dataStore.config.grid" size="24px" />
                </wd-cell>
                <wd-cell title="显示实线边框" clickable center :title-width="width">
                    <wd-switch v-model="dataStore.config.border" size="24px" />
                </wd-cell>
                <wd-cell title="板块靠近时自动吸附" clickable center :title-width="width">
                    <wd-switch v-model="dataStore.config.autoSnap" size="24px" />
                </wd-cell>
            </wd-cell-group>
        </wd-card>

        <wd-card custom-class="p0">
            <wd-cell-group border title="数据管理" custom-class="mini">
                <wd-cell v-for="item in cleanList" :title="item.title" clickable center :label="item.label"
                    is-link @click="clean(item.key)" title-width="80%" />
            </wd-cell-group>
        </wd-card>

        <wd-card custom-class="p0">
            <wd-cell-group border title="其他" custom-class="mini">
                <!-- <wd-cell title="七巧板简介" icon="service" @click="help" clickable is-link></wd-cell> -->
                <wd-cell title="关于" clickable is-link  to="/pages-sub/about" />
            </wd-cell-group>
        </wd-card>

        <wd-popup v-model="colorPop.show" position="bottom" closable custom-style="height: 400px; padding:16px" safe-area-inset-bottom @close="()=>colorPop.show=false">
            <view class="mb-4">
                <wd-icon name="chart" class="primary" />
                七巧板配色
            </view>
            <view v-for="colors in colorList" class="card" :class="{ border: colors[0] == dataStore.config.pieceColors[0] }"
                @click="changeColor(colors)"
                style="padding:8px 6px 0px 6px;margin:12px 0px;">
                <wd-grid :column="7" custom-style="--wot-grid-item-padding:0px;">
                    <wd-grid-item v-for="item in colors" use-icon-slot>
                        <template #icon><view :style="{ width: colorPop.size, height:colorPop.size, borderRadius: `4px`, background: item}" /></template>
                    </wd-grid-item>
                </wd-grid>
            </view>
        </wd-popup>

        <wd-popup v-model="themePop.show" position="bottom" closable custom-style="height: 320px; padding:16px" safe-area-inset-bottom @close="()=>colorPop.show=false">
            <view>
                <wd-icon name="tips" class="primary" />
                主题色
            </view>
            <wd-grid :column="5" clickable>
                <wd-grid-item v-for="item in themeColors" use-icon-slot :text="item" @itemclick="onThemeSelect(item)">
                    <template #icon><view :style="{ width: themePop.size, height:themePop.size, borderRadius: `4px`, background: item}" /></template>
                </wd-grid-item>
            </wd-grid>

            <view class="p-3">
                <view>自定义颜色</view>
                <wd-input type="text" v-model="themePop.custom" :maxlength="6" placeholder="请输入HEX颜色代码">
                    <template #prefix><wd-text text="#" /></template>
                    <template #suffix><wd-button size="small" type="primary" @click="onThemeSelect()">确定</wd-button></template>
                </wd-input>
            </view>
        </wd-popup>
    </Layout>
</template>

<script setup>
    import { COLORS } from "@tangram/shared"
    import { useDataStore, useUIStore } from '@/store'
    import { defaultProvider, cleanMineData } from '@U'

    const message = useMessage()
    const toast = useToast()
    const dataStore = useDataStore()
    const uiStore = useUIStore()

    const width = "40%"
    const colorPop = reactive({ show:false, size:'48px' })

    const colorList = [
        COLORS,
        ["#5470c6","#91cc75","#fac858","#ee6666","#73c0de","#3ba272","#fc8452"],
        ["#2ec7c9","#b6a2de","#5ab1ef","#ffb980","#d87a80","#8d98b3","#e5cf0d"],
        ["#d87c7c","#919e8b","#d7ab82","#6e7074","#61a0a8","#efa18d","#787464"]
    ]
    const providers = [{ label:"本地（无需联网）", value: defaultProvider }] //, { label:"远程", value:"remote" }
    const selectModes = [{ label:"纹理渲染", value: "texture" }, { label:"边框渲染", value:"border" }]

    const themePop = reactive({ show:false, size:'50px', custom:undefined })
    const themeColors = ["#3c63dd","#8c0776", "#2ba471", "#f5ba18", "#e37318", "#d54941", "#e851b3", "#8e56dd", "#029cd4", "#000000"] // "#0052d9",

    const cleanList = [
        { key:'wins', title:'清空解锁数据', label:`删除已解锁的记录` },
        { key:'graphs', title:'清空我的图形', label:`删除我的创作（不可撤销）`}
    ]

    const changeColor = cs=>{
        dataStore.config.pieceColors = cs

        colorPop.show = false
    }

    const onThemeSelect = v=>{
        let color = v || (colorPop.custom?`#${colorPop.custom}`:undefined)
        if(!color)  return toast.warning(`请输入颜色代码`)

        toast.show(`主题色设置为${color}`)
        uiStore.setColor(color)
        colorPop.show = false
    }

    const clean = key=>{
        let row = cleanList.find(v=>v.key==key)
        if(!row)    return

        message
            .confirm({title:`数据管理`, msg:`${row.label}，确定吗？`})
            .then(()=>{
                cleanMineData(key)
                    .then(()=> toast.success(`${row.title}`))
                    .catch(e=>console.debug(e))
            })
            .catch(()=>{})
    }
</script>