# 图片对象与贴纸化处理系统

## 目录

1. 可迁移的核心方法
2. Image Object Contract
3. 五种图片角色
4. 贴纸对象的分层结构
5. 人物、产品与证据的保真锁
6. 图片处理 Bake-off
7. 从源图到页面的制作流程
8. 静态 PPT 的构图转译
9. HTML / SVG 实现
10. PPTX 重建策略
11. 反 AI 与失败模式
12. 验收清单
13. 来源边界

## 1. 可迁移的核心方法

Vox Director 的关键不在“给图片加白边”，而在于先把一个画面做成**可分层的完整视觉对象**，再决定整体移动还是逐件拆解。对 PPT 最有价值的转译是：

1. **图片处理发生在排版前。** 先把主体、边缘、底衬、阴影和纹理做成一个成立的对象，再放进页面；不要把原图矩形拖进剩余空位后临时加效果。
2. **主体与世界分权。** 人脸、产品外形、屏幕、Logo、铭文和标签可以锁定为像素保真的摄影层；风格化只作用于边缘、底衬、背景和辅助道具。
3. **不同元素使用不同提取方式。** 人物、器物、产品适合 alpha cutout；报纸、截图、证据、标题条适合保留矩形 crop。不是所有图片都要抠图。
4. **边缘和阴影是结构证据。** 它们说明对象是被剪下、贴上、覆盖或悬浮的独立层；没有这个职责时不加。
5. **整套沿用同一材料语法。** 边缘粗糙度、白边厚度、阴影方向、纸张纹理和错版程度保持一致；页面可以换构图，材料不能每页重发明。
6. **先做代表图 Bake-off。** 用同一张真实图片比较 3 个处理方向，再把选中的方法扩展到全套；不要在不同图片上分别试风格，避免把素材差异误判成设计差异。
7. **贴纸是选项，不是默认。** 只有编辑拼贴、人物讲解、历史档案、文化叙事、产品物件化等方向适合贴纸化。数据证据、学术截图、严肃法律材料默认保持文档完整性。

来源不是视觉模板。只吸收“完整画面先成立、主体保真、分层提取、材料一致、代表图比稿和逐层 QA”，不把撕纸、胶带、半调、彩屑或持续漂移设为通用 PPT 装饰。

## 2. Image Object Contract

每张承担主视觉或证据职责的图片，在进入页面前声明：

```yaml
asset_id: founder-photo-01
role: hero|evidence|character|product|atmosphere|texture
object_mode: full-bleed|evidence-frame|photographic-cutout|material-collage|texture-field
integrity_lock: pixel-faithful|color-faithful|crop-only|conceptual
subject: 人物面部与上半身
subject_bbox_norm: [0.18, 0.05, 0.62, 0.90]
focal_point_norm: [0.47, 0.28]
must_preserve:
  - 面部身份与原始表情
  - 手势
extraction_mode: alpha-cutout|crop|none
edge_language: native|clean-scissor|paper-border|torn|soft-feather|geometric-mask
edge_width_px_at_1600: 14
support_substrate: none|paper-offset|color-field|shadow-only|material-plate
shadow_geometry:
  direction_deg: 90
  offset_px: [10, 16]
  blur_px: 14
  opacity: 0.28
texture_scope: none|background-only|support-only|all-noncritical
occlusion_plan: 主体压住年份数字，脸和手永不被辅助元素覆盖
family_id: portrait-paper-01
source_preservation: 不重绘、不镜像、不改表情、不改服装标识
```

必须同时记录 `Subject Contract` 中的裁切、负空间和方向字段。`Image Object Contract` 管“如何成为对象”，`Subject Contract` 管“如何被看见”，两者不能互相替代。

## 3. 五种图片角色

### 3.1 Full-bleed 场景

用于地点、空间、环境和强情绪摄影。靠裁切、负空间和局部亮度保护进入页面，不做白边贴纸。

### 3.2 Evidence frame 证据

用于截图、档案、报纸、研究图和原始文件。保留必要矩形边界、比例和来源；可做轻微裁切或加注释，但不得把证据抠成装饰碎片。

### 3.3 Photographic cutout 摄影贴纸

用于人物、产品、器物和明确主体。主体保持摄影真实性，边缘、底衬和阴影建立材料感。适合与大标题、年份、机制箭头发生遮挡关系。

### 3.4 Material collage 材料拼贴

同页包含多个有语义的对象：人物、产品、票据、地图、档案条。每件对象有独立边缘和深度，但共同服从一个焦点、一个阅读方向和同一材料家族。

### 3.5 Texture field 纹理场

只提供纸张、扫描、网点、胶片或印刷基底。它不能替代主视觉，也不能因为页面空而出现。纹理对比度必须低于正文和证据。

## 4. 贴纸对象的分层结构

一个合格的贴纸对象至少分成四层：

1. **Anchor / Subject**：原始摄影主体；人物身份、产品形状、标签文字和材质反射按保真锁处理。
2. **Edge**：剪切边、纸白边、撕裂边、柔羽或几何遮罩；只选一种主边缘语言。
3. **Support**：偏移纸片、色场、材料板或无；用于让边缘和透明关系可见。
4. **Depth**：接触阴影、纸片投影或无；方向必须与全页光源一致。

第五层 `Texture` 只能按合同限定范围：

- 人脸、皮肤、眼睛、产品标签、屏幕、铭文和数据读数默认不加半调、噪点或印刷错版。
- 纸张纹理优先放在 support / background；只有概念插画或经允许的档案风格才处理主体。
- 多张图来自不同来源时，可在非关键区域统一颗粒和色调，但不能抹平证据差异。

贴纸对象必须以透明背景资产保存或保持可编辑遮罩。不要把主体、白边、阴影与大面积页面背景烘成一个不可调 JPEG。

## 5. 人物、产品与证据的保真锁

### 5.1 人物

- 锁定面部、发型、表情、视线和关键手势；不要求模型替人物眨眼、微笑或改姿态。
- 风格化可作用于人物外轮廓、纸片底衬、服装之外的辅助道具和背景。
- 人脸与手不得被贴纸、印章、标题条或装饰碎片覆盖。
- 抠图后检查头发、眼镜、耳饰、手指和衣服空洞；白边不能把细小结构糊成一团。

### 5.2 产品

- 锁定外形比例、表面反射、接口、Logo 和标签每一个字；不做镜像。
- 产品只允许整体缩放、平移、受控旋转和投影变化；不能因“风格化”改变材质。
- 有透明、玻璃或金属边缘时，使用材料底衬帮助读边，不用不透明白边覆盖真实边缘。

### 5.3 证据

- 锁定坐标、标注、文字、来源和图例。证据图默认 `evidence-frame + crop-only`。
- 视觉层次靠裁切、局部放大、引导线和结论标题建立，不把研究截图变成撕纸贴纸。
- 若需要突出局部，保留一份完整证据，再用放大窗或第二裁切展示细节。

## 6. 图片处理 Bake-off

选择一张同时包含主体、边缘难点和真实色彩的代表图，使用 `assets/image-treatment-bakeoff-template.json` 记录三种方向：

1. **Documentary**：真实裁切、原色、无白边，验证证据和场景完整性。
2. **Photographic object**：透明抠图 + 一种边缘 + 一种底衬 / 阴影，验证主体物件化。
3. **Material collage**：主体与 1–2 个语义道具分层，验证材料体系和遮挡关系。

三个方向使用同一文案、同一主体比例和同一画布。评审只看：

- 哪个方向最支持 Visual Thesis；
- 主体身份和关键信息是否保真；
- 25% 缩略图是否仍能一眼识别主体；
- 边缘、阴影与底衬是否真的建立层次；
- 扩展到 5 页时是否会退化成重复贴纸墙。

选中后冻结 `family_id`、边缘语言、阴影几何和纹理范围。后续页面允许改变对象数量、尺度和构图，不允许改变材料语法。

## 7. 从源图到页面的制作流程

### 7.1 先审源图

打开原图，记录主体框、焦点、关键边缘、负空间、光源、分辨率和版权。没有观察图像就不能写 `object-position` 或决定抠图。

### 7.2 决定 crop 还是 cutout

- 有意义的矩形边界、界面、报纸、图表、照片语境：`crop`。
- 独立人物、产品、器物、标志性物件：`alpha-cutout`。
- 多主体缠绕、透明材质、毛发复杂且低分辨率：优先换图或保留场景，不强抠。

### 7.3 清理 alpha

- 去除背景残色、白边、孤立碎片和被误带入的邻接物。
- 保留最大语义连通体，但不要机械删除独立的手指、眼镜、线缆或配件。
- 局部擦除使用羽化遮罩，之后重新检查 100% 和深浅两种底色。
- 透明边缘需要预乘 alpha 或去色边，避免在深色页面出现白色光圈。

### 7.4 构建边缘和深度

- 先确定页面光源，再设置全部图片的投影方向。
- 白边厚度按最终画布计算，而不是按源图像素；1600×900 页面通常从 8–18px 试起，但以缩略图可见、100% 不笨重为准。
- 接触阴影用于贴近页面；偏移纸片阴影用于剪贴；发光不属于纸质贴纸。
- 边缘粗糙度与图片分辨率匹配，不能粗到吞掉五官或文字。

### 7.5 放回真实位置

参考图复刻或从成品拆元素时，对象最终应回到原有视觉位置，除非 Reconstruction Contract 明确重构。随意把拆出的元素重新散排，会丢失原作的关系和重心。

### 7.6 页面合成

- 先放 hero，再放支持对象；不要平均分配。
- 让对象发生一次清晰遮挡：压住超大数字、穿过边界或与标题形成前后关系。
- 贴纸角度变化要有来源，例如运动方向、档案散落或手工拼贴；随机旋转 2°–5°不是自动获得人味。
- 单页 1 个主要摄影对象，支持对象通常不超过 2 个。更多对象必须形成证据链或机制，而不是素材堆积。

## 8. 静态 PPT 的构图转译

Vox Director 用 `fly-in / slap / drop / pop-settle` 表达对象落位。静态 PPT 不需要模仿动画，而要把“落位后的力”冻结在构图中：

- **fly-in 的终态**：对象从画布边界进入，保留被边界截断的方向性和前后遮挡。
- **slap 的终态**：主体尺度明显大于支持物，略有角度和短硬阴影，像被压在页面上。
- **drop 的终态**：对象落在基线、平台或材料底衬上，阴影接近接触面。
- **pop-settle 的终态**：主体居中或压住旧位置，轮廓清晰，不留下重影副本。
- **parallax 的静态证据**：前景更大更清晰、中景承载信息、背景低对比；不是把所有图都加同样阴影。

真正需要 PPT 动画时，只对独立对象做整体刚性变换：平移、缩放、轻微旋转、透明度和阴影变化。文字、脸、Logo、标签和证据内部保持稳定；一页一个主要运动，动画关闭后终态完整成立。

## 9. HTML / SVG 实现

透明 PNG 的纸白边可用 SVG morphology 生成，不需要给矩形容器加边框：

```html
<svg aria-hidden="true" width="0" height="0">
  <filter id="paper-edge" x="-20%" y="-20%" width="140%" height="150%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="8" result="edgeMask"/>
    <feFlood flood-color="#F3F0E8" result="paperColor"/>
    <feComposite in="paperColor" in2="edgeMask" operator="in" result="paperEdge"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="shadowBlur"/>
    <feOffset in="shadowBlur" dx="10" dy="16" result="shadowOffset"/>
    <feFlood flood-color="#000000" flood-opacity=".28" result="shadowColor"/>
    <feComposite in="shadowColor" in2="shadowOffset" operator="in" result="paperShadow"/>
    <feMerge>
      <feMergeNode in="paperShadow"/>
      <feMergeNode in="paperEdge"/>
      <feMergeNode in="SourceGraphic"/>
    </feMerge>
  </filter>
</svg>
<img class="photo-object" src="subject-transparent.png" alt="人物照片">
```

```css
.photo-object {
  filter: url(#paper-edge);
  transform: rotate(-2deg);
  transform-origin: 52% 64%;
}
```

注意：

- `feMorphology` 半径、阴影和旋转必须来自 Image Object Contract，不准每页临时变化。
- 在 Chromium 实际截图确认 SVG filter、alpha 边缘和阴影没有被裁切。
- 图片容器要留出 filter expansion 区域，不能因为 `overflow:hidden` 切掉白边和阴影。
- 对玻璃、烟雾、毛发和证据图不用该滤镜。

## 10. PPTX 重建策略

可编辑 PPTX 的优先级：

1. 原始图片保留为独立媒体；裁切使用原生 crop。
2. 简单几何遮罩、偏移底衬和投影使用 PowerPoint 原生形状。
3. 复杂 alpha 主体可作为透明 PNG；白边和阴影可以预合成，但源主体文件必须同时交付。
4. 标题、Logo、标签、数据和引导线保持原生可编辑，不烘进贴纸图片。
5. 输出后重新渲染，检查 PPTX 与 HTML 的边缘宽度、阴影方向、裁切和遮挡是否一致。

## 11. 反 AI 与失败模式

直接拒绝：

- 每张图片都做白边贴纸；
- 每页固定撕纸、胶带、回形针、印章、彩屑、箭头和噪点；
- 用贴纸数量填满空白；
- 随机 3° 旋转和统一长阴影冒充手工感；
- 在人脸、产品标签、屏幕和数据上铺半调或颗粒；
- 抠图边缘带白光圈、丢手指、断发丝，却用粗白边掩盖；
- 证据截图被裁成无法核验的碎片；
- 四个同尺寸贴纸排成卡片墙；
- 装饰碎片没有内容角色，只为“Vox 味”；
- 主视觉已经完整，仍加一层纸片底衬和一层发光圆。

删除一个贴纸、阴影、纹理或底衬后，如果内容、深度和材料关系都没有损失，它就是装饰。

## 12. 验收清单

- 每张主图是否有 Subject Contract 与 Image Object Contract；
- object mode 是否由内容角色决定，而不是默认贴纸化；
- 人脸、产品形状、标签、屏幕和证据是否符合 integrity lock；
- crop 与 cutout 是否选对，是否保留语境；
- alpha 是否无白圈、残色、孤立碎片和误删结构；
- 同一 family 的边缘宽度、粗糙度、阴影方向和纹理范围是否一致；
- support substrate 是否让材料可见，而不是再造一张卡片；
- 主体、支持物和背景是否形成清晰前中后景；
- 25% 缩略图能否识别主体，100% 是否能看清边缘质量；
- 深色和浅色底上是否都没有透明边缘污染；
- 贴纸对象是否偶尔使用并服务 Visual Thesis；
- 动画关闭后页面是否仍完整；
- HTML / PPTX 导出是否保持裁切、遮挡、白边和阴影一致。

## 13. 来源边界

本方法提取自 2026-07-19 检查的官方仓库快照 `987be2f42332247a3ad7a244c76e86fca92c1f1d`：

- 总流程与 image-first / motion-after：`https://github.com/Alisa0808/vox-director/blob/987be2f42332247a3ad7a244c76e86fca92c1f1d/README.md`
- 图片分层与提示结构：`https://github.com/Alisa0808/vox-director/blob/987be2f42332247a3ad7a244c76e86fca92c1f1d/references/prompt-guide.md`
- 人物 / 产品摄影锚点与保真锁：`https://github.com/Alisa0808/vox-director/blob/987be2f42332247a3ad7a244c76e86fca92c1f1d/scripts/croll_keyframes.py`
- crop / cutout / residue cleanup 与元素回位：`https://github.com/Alisa0808/vox-director/blob/987be2f42332247a3ad7a244c76e86fca92c1f1d/references/local-engine.md`
- 可执行元素提取：`https://github.com/Alisa0808/vox-director/blob/987be2f42332247a3ad7a244c76e86fca92c1f1d/scripts/extract_elements.py`

仓库服务于动态拼贴视频；本 Skill 只转译能提高静态演示质量、保真度和可验证性的部分。特定视觉母题、视频模型、商业 API、彩屑和逐帧动画不进入 PPT 默认系统。
