# 两步路去广告与隐藏商城

## 功能说明

- 拦截旧的开屏、弹窗接口，并关闭新版冷启动、热启动和插屏广告配置。不保证屏蔽所有第三方广告或已缓存的素材。
- 隐藏首页「装备」区块和「我的 → 两步路商城」。拦截两步路的有赞专属域名、共享首页和商品页入口，并按两步路店铺 ID 拦截商品详情接口。不封锁整个有赞。其他 App 使用不同店铺时不会匹配这些店铺规则。通过系统浏览器或其他入口打开同一家两步路店铺也会受影响。
- 不删除线路、赛事、约伴和保险入口。App 底栏的「装备」按钮可能仍显示。
- 不修改会员文案、状态或到期时间。

## 使用说明

1. 在 Quantumult X（iOS）开启重写和 MitM，确认 MitM 证书已安装且受信任。
2. 将下方重写合并进现有的 `[rewrite_local]`，不需要创建重复的区段。如果用了旧版会员重写，请删除匹配 `myVipInfo` 和 `/vip/message` 的两条。
3. 把两条商城 `host` 规则合并进现有的 `[filter_local]`，放在通用匹配规则前，并使用规则分流。已有条目不用重复添加。
4. 在现有 `[mitm]` 的 `hostname =` 列表保留或添加 `helper.2bulu.com`、`h5.youzan.com`、`tuicashier.youzan.com` 和 `cashier.youzan.com`。`h5.2bulu.com` 如果只为旧会员规则添加，可以移除。
5. 保存后彻底退出并重新打开两步路。

如果已经配置了上一版，只需添加下面新增的两条 `tuicashier` / `cashier` 规则，并补充两个 MitM 域名。JS 不用更新。

## Quantumult X 配置

```ini
[rewrite_local]
^https?:\/\/helper\.2bulu\.com\/(?:getSplash|getPopInfo)(?:\?.*)?$ url reject
^https:\/\/helper\.2bulu\.com\/(?:adConfig\/get|getAppEntranceConfig)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https:\/\/helper\.2bulu\.com\/(?:v9\/home\/indexConfig|promote\/getAppUserModule)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https://h5\.youzan\.com/wscshop/showcase-api/homepage\.jsonp\?(?:[^&#]+&)*refHost=shop45920354\.m\.youzan\.com(?:&[^#]*)?$ url reject
^https://h5\.youzan\.com/ (?i)\r\n(?:Origin|Referer):[\t\x20]*https?://shop45920354(?:\.m)?\.youzan\.com(?=[/?#]|\r\n|$) url-and-header reject
^https://tuicashier\.youzan\.com/pay/wscgoods_order(?:\?.*)?$ (?i)\r\n(?:Origin|Referer):[\t\x20]*https?://shop45920354(?:\.m)?\.youzan\.com(?=[/?#]|\r\n|$) url-and-header reject
^https://(?:tuicashier|cashier)\.youzan\.com/[^?#]*\?(?:[^&#]*&)*(?:kdt_id|kdtId)=45728186(?:&[^#]*)?$ url reject

[filter_local]
host, shop45920354.m.youzan.com, reject
host, shop45920354.youzan.com, reject
# 如果第三方广告仍出现，可逐条取消注释。域名规则也会影响其他 App。
;host, ad-api.adn-plus.com.cn, reject
;host, s.funlinkads.com, reject
;host, bid.buluken.com, reject
;host, inner.baihemob.com, reject

[mitm]
hostname = helper.2bulu.com, h5.youzan.com, tuicashier.youzan.com, cashier.youzan.com
```

## 排查

- 不需要隐藏或屏蔽商城时，移除最后四条重写和两条商城域名规则即可。新增规则使用两步路店铺来源或店铺 ID，其他有赞店铺不会匹配。
- 最新抓包中，商城首页和共享初始化请求已经是 `404`。商品页入口 `tuicashier.youzan.com/pay/wscgoods_order` 以及带店铺 ID `45728186` 的商品接口仍是 `200`。新增规则针对这些请求。
- 如果商城仍能加载，查看 HTTP Analyzer 中 `tuicashier.youzan.com` 和 `cashier.youzan.com` 的请求是否变成 `404`。页面壳残留时，以商品图片和商品详情是否还能加载为准。
- 如果开屏或插屏仍出现，先查看 HTTP Analyzer 是否记录到 `adConfig/get` 和 `getAppEntranceConfig`、是否命中重写，再考虑启用备用域名规则。
- 反馈时提供 App 版本、广告出现位置和相关请求的域名与路径即可，不要贴查询参数、Cookie 或完整回包。

旧版开屏和弹窗路径参考 [blackmatrix7 的 Quantumult X 广告规则](https://github.com/blackmatrix7/ios_rule_script/blob/master/rewrite/QuantumultX/Advertising/Advertising.conf#L463)。
