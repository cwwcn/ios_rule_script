# 两步路会员信息重写与去广告

## 功能说明

- 保留原有的 VIP / SVIP 会员信息重写：修改客户端收到的会员状态和到期时间，不更改服务器上的订阅状态。
- 拦截 `getSplash` 和 `getPopInfo`，分别对应已知的开屏广告和弹窗接口。不封锁整个域名，不覆盖首页信息流或横幅广告。

## 支持平台

- Quantumult X（iOS）

## 使用说明

1. 在 Quantumult X 中开启重写和 MitM，并确认 MitM 证书已安装且受信任。
2. 将下方三条规则加入现有的 `[rewrite_local]`。如果之前配置过两步路会员重写，用前两条替换原来的两条，不要同时保留新旧规则。
3. 把两个域名合并到现有 `[mitm]` 的 `hostname =` 列表，已有的域名不用重复添加。
4. 保存后彻底退出并重开两步路，检查开屏和弹窗；打开会员页刷新会员信息。

## 配置

### Quantumult X

```ini
[rewrite_local]
^https:\/\/h5\.2bulu\.com\/api\/v9\/vip\/myVipInfo\?(?:[^&#]+&)*userId=[^&#]+(?:&[^#]*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https:\/\/helper\.2bulu\.com\/vip\/message(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https?:\/\/helper\.2bulu\.com\/(?:getSplash|getPopInfo)(?:\?.*)?$ url script-echo-response https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js

[mitm]
hostname = h5.2bulu.com, helper.2bulu.com
```

## 排查

- 如果只想去广告，保留第三条即可，MitM 只需包含 `helper.2bulu.com`。
- 如果启用后出现异常，先停用第三条验证，会员重写不用一起删。
- 如果广告仍出现，先确认 Quantumult X 的 HTTP Analyzer 是否记录到上述两条广告路径。反馈时只需提供广告出现的位置、App 版本、请求域名和路径，请勿贴出查询参数、Cookie 或完整回包。
- 规则和脚本已通过本地模拟，实际拦截效果以 iPhone 上命中的请求为准。

## 参考

- [Curtinp118 的两步路会员信息重写](https://github.com/curtinp118/Scripthub/tree/main/scripts/2bulu)
- [blackmatrix7 的 Quantumult X 广告规则](https://github.com/blackmatrix7/ios_rule_script/blob/master/rewrite/QuantumultX/Advertising/Advertising.conf#L463)
