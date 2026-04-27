export type ParamDef = {
  name: string;
  desc?: string;
  placeholder?: string;
  enum?: string[];
  optional?: boolean;
  /** 仅当同一指令中另一参数取特定值时才显示并参与预览 */
  showIf?: { param: string; in: string[] };
};

export type Command = {
  id: string;
  name: string;
  category: string;
  desc: string;
  /** 单行语法；多用法时用数组分行展示 */
  syntax: string | string[];
  params?: ParamDef[];
  variadic?: boolean;
  variadicHint?: string;
  returns?: string;
  examples?: string[];
  notes?: string[];
  /** 只读展示，不可发送（用于下行指令等仅作参考的条目） */
  disabled?: boolean;
  /** 在左侧指令目录里隐藏（用于自动补全细化项，如 `time posix`） */
  hiddenInCatalog?: boolean;
  /** 在输入框自动补全里隐藏（用于只在目录详情里展示的伞形条目，如 `ble_config`） */
  hiddenInSuggest?: boolean;
  /** 本指令的各种子用法 id，详情面板会逐条展开解释；示例/返回改由子条目提供 */
  subcommands?: string[];
};

export const CATEGORIES = [
  '基础设置',
  '调试指令',
  '通讯指令',
  '通讯上行',
  '通讯下行',
  '状态通知',
  '模组控制',
  '模组查询',
] as const;

/** 每个分类的视觉色。图标见 components/CategoryIcon.tsx。 */
export const CATEGORY_META: Record<(typeof CATEGORIES)[number], { color: string }> = {
  基础设置: { color: '#6366f1' },
  调试指令: { color: '#a855f7' },
  通讯指令: { color: '#0ea5e9' },
  通讯上行: { color: '#059669' },
  通讯下行: { color: '#d97706' },
  状态通知: { color: '#eab308' },
  模组控制: { color: '#e11d48' },
  模组查询: { color: '#14b8a6' },
};

export const COMMANDS: Command[] = [
  // ===== 基础设置 =====
  {
    id: 'model',
    name: 'model',
    category: '基础设置',
    desc: '设置或查询模组的 model',
    syntax: ['model', 'model <model_name>'],
    hiddenInSuggest: true,
    subcommands: ['model_query', 'model_set'],
    notes: [
      '硬件产品 MCU 上电后应在第一时间上报 model',
      '同一模组请勿复用不同的 model',
    ],
  },
  {
    id: 'model_query',
    name: 'model',
    category: '基础设置',
    hiddenInCatalog: true,
    desc: '查询模组当前 model',
    syntax: 'model',
    returns: '当前 model',
    examples: ['↑ model', '↓ xiaomi.prod.v2'],
  },
  {
    id: 'model_set',
    name: 'model',
    category: '基础设置',
    hiddenInCatalog: true,
    desc: '设置模组的 model',
    syntax: 'model <model_name>',
    params: [
      {
        name: 'model_name',
        desc: '公司名.产品类别.版本，长度 ≤ 23',
        placeholder: 'xiaomi.prod.v2',
      },
    ],
    returns: '成功返回 ok，非法返回 error',
    examples: ['↑ model xiaomi.prod.v2', '↓ ok'],
  },
  {
    id: 'ble_config',
    name: 'ble_config',
    category: '基础设置',
    desc: '设置、查看模组 PID 及 BLE 固件版本号',
    syntax: ['ble_config set <pid> <ble_version>', 'ble_config dump'],
    hiddenInSuggest: true,
    subcommands: ['ble_config_set', 'ble_config_dump'],
  },
  {
    id: 'ble_config_set',
    name: 'ble_config set',
    category: '基础设置',
    hiddenInCatalog: true,
    desc: '设置模组 PID 及 BLE 固件版本号',
    syntax: 'ble_config set <pid> <ble_version>',
    params: [
      { name: 'pid', placeholder: '156', desc: '十进制 PID，<65536' },
      { name: 'ble_version', placeholder: '0001', desc: '与 MCU 的版本保持一致' },
    ],
    returns: 'ok',
    examples: ['↑ ble_config set 156 0001', '↓ ok'],
  },
  {
    id: 'ble_config_dump',
    name: 'ble_config dump',
    category: '基础设置',
    hiddenInCatalog: true,
    desc: '查看模组 PID 及 BLE 固件版本号',
    syntax: 'ble_config dump',
    returns: 'PID 及 BLE 固件版本',
    examples: ['↑ ble_config dump', '↓ ["product id":156,"version":1.3.0_0000]'],
  },
  {
    id: 'mcu_version',
    name: 'mcu_version',
    category: '基础设置',
    desc: '设置 MCU 固件版本，必须为 4 位数字',
    syntax: 'mcu_version <version>',
    params: [
      { name: 'version', placeholder: '0001', desc: '4 位数字版本号' },
    ],
    returns: '合法返回 ok，非法返回 error',
    examples: ['↑ mcu_version 0001', '↓ ok', '↑ mcu_version A001', '↓ error'],
    notes: [
      'MCU 上电或 OTA 之后第一时间应正确设置 mcu version',
      '若下行指令收到 MIIO_mcu_version_req，应立即上报 MCU 固件版本',
      '否则将无法通过验收测试',
    ],
  },

  // ===== 调试指令 =====
  {
    id: 'set_log_level',
    name: 'set_log_level',
    category: '调试指令',
    desc: '设置模组 log 级别',
    syntax: 'set_log_level <log_level>',
    params: [
      {
        name: 'log_level',
        enum: ['0', '1', '2', '3', '4', '5'],
        desc: '0=debug 1=info 2=warning 3=error 4=fatal 5=off',
        placeholder: '0',
      },
    ],
    returns: '合法返回 ok，非法返回 error',
    examples: ['↑ set_log_level 0', '↓ ok'],
    notes: [
      '工单中需要提供模组日志时，请提供 debug 级别（0）日志',
      '上线固件不得设为 debug 级别日志',
    ],
  },

  // ===== 通讯指令 =====
  {
    id: 'get_down',
    name: 'get_down',
    category: '通讯指令',
    desc: '获取模组的下行指令，无下行返回 down none',
    syntax: 'get_down',
    returns: 'down <method> <args...> 或 down none',
    examples: ['↑ get_down', '↓ down set_properties 1 1 10'],
    notes: [
      '推荐每 200ms 轮询一次',
      '收到下行指令应立即响应，无法识别时用 error 回复',
    ],
  },
  {
    id: 'result',
    name: 'result',
    category: '通讯指令',
    desc: '回复模组的下行指令执行结果',
    syntax: 'result <value1> <value2> ...',
    variadic: true,
    variadicHint: '按下行指令类型填入返回值，最多 64 个参数',
    returns: 'ok 或 error',
    examples: ['↑ result 1 1 0', '↓ ok'],
    notes: ['最多 64 个参数，整个指令最多 512 字节'],
  },
  {
    id: 'error',
    name: 'error',
    category: '通讯指令',
    desc: '下行指令出错或不识别时回复错误信息',
    syntax: 'error <message> <error_code>',
    params: [
      { name: 'message', placeholder: '"memory error"', desc: '必须是双引号括起的字符串' },
      { name: 'error_code', placeholder: '-5003', desc: '-9999 到 -5000 的整数' },
    ],
    returns: '成功 ok，失败 error',
    examples: ['↑ error "memory error" -5003', '↓ ok'],
  },

  // ===== 通讯上行 =====
  {
    id: 'properties_changed',
    name: 'properties_changed',
    category: '通讯上行',
    desc: '上报属性变化，至少一组 siid/piid/value，推荐聚合上报',
    syntax: 'properties_changed <siid> <piid> <value> ...',
    params: [
      { name: 'siid', placeholder: '1' },
      { name: 'piid', placeholder: '1' },
      { name: 'value', placeholder: '17' },
    ],
    variadic: true,
    variadicHint: '可继续追加 siid piid value，最多 64 个参数',
    returns: 'ok 或 error',
    examples: [
      '↑ properties_changed 1 1 17',
      '↓ ok',
      '↑ properties_changed 1 1 17 1 2 "hi"',
      '↓ ok',
    ],
    notes: [
      '每秒更新一次，同名属性仅保留最后一条',
      '多属性变化推荐聚合上报',
    ],
  },
  {
    id: 'event_occured',
    name: 'event_occured',
    category: '通讯上行',
    desc: '上报事件发生，至少一组 siid/eiid 及事件参数',
    syntax: 'event_occured <siid> <eiid> <piid> <value> ...',
    params: [
      { name: 'siid', placeholder: '1' },
      { name: 'eiid', placeholder: '1' },
      { name: 'piid', placeholder: '1' },
      { name: 'value', placeholder: '17' },
    ],
    variadic: true,
    variadicHint: '可继续追加 piid value，最多 64 个参数',
    returns: 'ok 或 error',
    examples: ['↑ event_occured 1 1 1 17 2 "hi"', '↓ ok'],
    notes: [
      'event 立即上报，不受每秒限制',
      'event_occured 每秒不得多于 3 次',
    ],
  },

  // ===== 通讯下行（云端下发，设备仅接收，此处仅作格式参考） =====
  {
    id: 'set_properties',
    name: 'set_properties',
    category: '通讯下行',
    disabled: true,
    desc: '云端 set_properties 控制指令，由模组下发给 MCU',
    syntax: 'down set_properties <siid> <piid> <value> ...',
    params: [
      { name: 'siid', placeholder: '1' },
      { name: 'piid', placeholder: '1' },
      { name: 'value', placeholder: '10' },
    ],
    variadic: true,
    returns: 'MCU 需回复: result <siid> <piid> <code> ...',
    examples: [
      '↓ down set_properties 1 1 10',
      '↑ result 1 1 0',
      '↑ properties_changed 1 1 10',
    ],
    notes: [
      '处理后需后加一条 properties_changed 更新云端缓存',
      '4s 超时失败',
    ],
  },
  {
    id: 'get_properties',
    name: 'get_properties',
    category: '通讯下行',
    disabled: true,
    desc: '云端 get_properties 查询指令，由模组下发给 MCU',
    syntax: 'down get_properties <siid> <piid> ...',
    params: [
      { name: 'siid', placeholder: '2' },
      { name: 'piid', placeholder: '2' },
    ],
    variadic: true,
    returns: 'MCU 需回复: result <siid> <piid> <code> [value] ...',
    examples: [
      '↓ down get_properties 2 2',
      '↑ result 2 2 0 10',
      '↓ down get_properties 2 2 2 3',
      '↑ result 2 2 0 10 2 3 0 "str_value"',
    ],
    notes: ['4s 超时失败，需 MCU 立即返回结果'],
  },
  {
    id: 'action',
    name: 'action',
    category: '通讯下行',
    disabled: true,
    desc: '云端 action 调用，由模组下发给 MCU',
    syntax: 'down action <siid> <aiid> <piid> <value> ...',
    params: [
      { name: 'siid', placeholder: '1' },
      { name: 'aiid', placeholder: '1' },
      { name: 'piid', placeholder: '1' },
      { name: 'value', placeholder: '10' },
    ],
    variadic: true,
    returns: 'MCU 需回复: result <siid> <aiid> <code> <piid> <value> ...',
    examples: [
      '↓ down action 2 1',
      '↑ result 2 1 0',
      '↓ down action 1 1 1 10',
      '↑ result 1 1 0 3 10',
    ],
    notes: ['4s 超时失败，需 MCU 立即返回结果'],
  },

  // ===== 状态通知 =====
  {
    id: 'MIIO_net_change',
    name: 'MIIO_net_change',
    category: '状态通知',
    disabled: true,
    desc: '模组网络状态变化通知（下行，由模组主动下发）',
    syntax: 'down MIIO_net_change <state>',
    params: [
      {
        name: 'state',
        enum: ['offline', 'local', 'cloud', 'updating', 'uap', 'unprov'],
        desc: '最新网络状态',
      },
    ],
    examples: ['↓ down MIIO_net_change cloud'],
    notes: ['可用于改变 Wi-Fi 状态灯'],
  },
  {
    id: 'update_fw',
    name: 'update_fw',
    category: '状态通知',
    disabled: true,
    desc: '模组通知 MCU 进行 OTA 升级（下行，由模组主动下发）',
    syntax: 'down update_fw',
    returns: 'MCU 回复 result "ready" 或 result "busy"',
    examples: [
      '↓ down update_fw',
      '↑ result "ready"',
      '↓ ok',
      '进入 xmodem-128 开始下载',
    ],
    notes: [
      'ready 进入正常升级流程；busy 向服务器返回升级失败',
      '不同平台 MCU 固件大小限制不同，详见《模组选型文档》',
    ],
  },
  {
    id: 'inc_installing',
    name: 'inc_installing',
    category: '状态通知',
    desc: '上报 OTA 安装进度',
    syntax: 'inc_installing <progress>',
    params: [
      { name: 'progress', placeholder: '100', desc: '安装进度百分比' },
    ],
    returns: 'ok',
    examples: ['↑ inc_installing 100', '↓ ok'],
    notes: ['INC OTA 无需 Xmodem 传输，直接回复 100 即可'],
  },

  // ===== 模组控制 =====
  {
    id: 'echo',
    name: 'echo',
    category: '模组控制',
    desc: '控制模组串口回显开关',
    syntax: ['echo on', 'echo off'],
    hiddenInSuggest: true,
    subcommands: ['echo_on', 'echo_off'],
    notes: ['串口调试时建议打开回显', '不带参数调用非法，会被拒绝'],
  },
  {
    id: 'echo_on',
    name: 'echo on',
    category: '模组控制',
    hiddenInCatalog: true,
    desc: '打开模组串口回显',
    syntax: 'echo on',
    returns: 'ok',
    examples: ['↑ echo on', '↓ ok'],
  },
  {
    id: 'echo_off',
    name: 'echo off',
    category: '模组控制',
    hiddenInCatalog: true,
    desc: '关闭模组串口回显',
    syntax: 'echo off',
    returns: 'ok',
    examples: ['↑ echo off', '↓ ok'],
  },
  {
    id: 'reboot',
    name: 'reboot',
    category: '模组控制',
    desc: '控制模组重启，0.5 秒内生效',
    syntax: 'reboot',
    returns: 'ok',
    examples: ['↑ reboot', '↓ ok'],
  },
  {
    id: 'restore',
    name: 'restore',
    category: '模组控制',
    desc: '恢复出厂设置，清除 Wi-Fi 配置及遥控器相关信息后重启',
    syntax: 'restore',
    returns: 'ok',
    examples: ['↑ restore', '↓ ok'],
    notes: ['清除 Wi-Fi 网络配置及遥控器相关信息，并在 0.5s 内重启'],
  },
  {
    id: 'reset_wifi',
    name: 'reset_wifi',
    category: '模组控制',
    desc: '仅重置 Wi-Fi 网络配置，保留蓝牙配对信息',
    syntax: 'reset_wifi',
    returns: 'ok',
    examples: ['↑ reset_wifi', '↓ ok'],
    notes: ['仅清除 Wi-Fi 网络配置，保留蓝牙遥控器相关信息，并在 0.5s 内重启'],
  },
  {
    id: 'factory',
    name: 'factory',
    category: '模组控制',
    desc: '进入产测模式，连接预设路由器 miio_default',
    syntax: 'factory',
    returns: 'ok',
    examples: ['↑ factory', '↓ ok'],
    notes: [
      '预设 SSID: miio_default, 密码: 0x82562647',
      '使用 reboot/restore 可退出 factory 模式',
    ],
  },

  // ===== 模组查询 =====
  {
    id: 'net',
    name: 'net',
    category: '模组查询',
    desc: '查询模组网络状态',
    syntax: 'net',
    returns: 'offline | local | cloud | updating | uap | unprov',
    examples: ['↑ net', '↓ cloud'],
  },
  {
    id: 'time',
    name: 'time',
    category: '模组查询',
    desc: '查询模组日期时间',
    syntax: ['time', 'time posix'],
    hiddenInSuggest: true,
    subcommands: ['time_default', 'time_posix'],
  },
  {
    id: 'time_default',
    name: 'time',
    category: '模组查询',
    hiddenInCatalog: true,
    desc: '查询模组本地日期时间',
    syntax: 'time',
    returns: '本地日期时间字符串',
    examples: ['↑ time', '↓ 2015-06-04 16:58:07'],
  },
  {
    id: 'time_posix',
    name: 'time posix',
    category: '模组查询',
    hiddenInCatalog: true,
    desc: '查询模组 UTC 时间戳（POSIX）',
    syntax: 'time posix',
    returns: 'UTC 时间戳（秒）',
    examples: ['↑ time posix', '↓ 1434446397'],
  },
  {
    id: 'mac',
    name: 'mac',
    category: '模组查询',
    desc: '查询模组 MAC 地址',
    syntax: 'mac',
    examples: ['↑ mac', '↓ 34ce00892ab7'],
  },
  {
    id: 'version',
    name: 'version',
    category: '模组查询',
    desc: '查询模组固件版本号',
    syntax: 'version',
    examples: ['↑ version', '↓ 2.0.0'],
  },
  {
    id: 'help',
    name: 'help',
    category: '模组查询',
    desc: '查询模组所有支持的指令和参数格式',
    syntax: 'help',
  },
];

export const CODE_STATUS: { code: string; desc: string }[] = [
  { code: '0', desc: '成功' },
  { code: '1', desc: '已接收，未完成' },
  { code: '-4001', desc: '属性不可读' },
  { code: '-4002', desc: '属性不可写' },
  { code: '-4003', desc: '属性/方法/事件不存在' },
  { code: '-4004', desc: '其他内部错误' },
  { code: '-4005', desc: '属性 value 错误' },
  { code: '-4006', desc: '方法 in 参数错误' },
  { code: '-4007', desc: 'did 错误' },
];
