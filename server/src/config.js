import { readFileSync, existsSync, statSync, watch } from 'node:fs'
import { debounce, merge } from 'lodash-es'
import logger from './common/logger.js'
import  { CONFIG_FILE, C } from './fields.js'

const configFile = CONFIG_FILE

const config = {
    port: 10004,
    cors: !global.isPro ?? false,
    dataDir: "data",        //附近保存路径
    /**
     * 静态资源处理
     *
     * nginx 处理
     *
        # 让 Nginx 直接托管 /h5 （示例） 下的文件
        location /h5/ {
            root /path/to/www;
            try_files $uri $uri/ /h5/index.html;

            # 缓存 1 天
            expires 1d;

            # 自动生成 ETag
            etag on;

            # 推荐加上 gzip 支持
            gzip on;
            gzip_types text/plain text/css application/javascript application/json image/svg+xml;
        }
     */
    wwwEnable: true,        //是否启用静态资源，如果前置 nginx，建议关闭此功能（nginx 性能更高更稳定）
    wwwDir: "h5",           //静态资源目录
    wwwPrefix: "/h5",       //静态资源前缀，默认 /，注意结尾无需填写 /
    wwwCache: 86400,        //静态资源缓存，单位 秒，默认1天
    wwwEtag: true,          //是否启用 etag 实体标签，用于判断缓存更新
    /**
     * 服务地址前缀，留空则使用请求的地址，通常用于页面跳转
     * 示例 http://localhost:10002/
     * 要以 / 结尾噢
     */
    server: "",

    pageViewEnable: true,   //是否启用 PV 统计

    app:{
    },
    img: {
        toWebp: true,       //是否转换为 webp 格式
        exts: ["JPG","PNG","JPEG"],
        quality: 60,        //webp 质量（0到100）
    },
    db: {
        prefix: "",
        type: "sqlite3",
        file:"tangram.db"
    },
    secret: {
        autoInit: true,
        adminAccount: "admin",
        pwdRetryMax: 3,
        sm4Key: "6e8fdcf1f6823938af8a09b878fa77f3",
        jwtKey: "0a9c89fa6304f4764be94ae9cda1ecbd",
        jwtExpire: process.env.NODE_ENV === 'production'? "12h" : "365d",
        // 携带 JWT 的请求头名称，请填写小写
        header: "nua",

        /**
         * 特权配置，用于执行特殊操作
         * 请通过 server.js --config 生成
         */
        presHeader: "president",
        presKey: "",
        presPwd: ""
    },
    http: {
        // /common/** 资源的缓存时间，设置小于等于0则不推荐缓存头
        commonExpire: 3600
    },
    sys :{
        log: true,              //是否记录操作日志
        logMax: 360,            //日志存活天数
    }
}


const loadConfig = ()=> {
    let fileCfg = JSON.parse(readFileSync(configFile, { encoding: 'utf-8' }))
    merge(config, fileCfg)
    return fileCfg
}

//仅当生产模式才监听配置文件的变动
if(existsSync(configFile) && statSync(configFile).isFile()){
    let fileCfg = loadConfig()
    //开启监听
    const onConfigChange = debounce(()=>{
        logger.info("监听到配置文件变化 :)", configFile)
        loadConfig()
    }, 1000)

    //仅当生产模式才监听配置文件的变动
    if(global.isPro || process.env.NODE_ENV=='production')
        watch(configFile, onConfigChange)

    global.isDebug && logger.debug(`从${configFile}中读取配置文件`, fileCfg)
}

export default config
