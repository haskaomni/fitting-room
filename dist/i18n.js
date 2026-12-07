/* UI i18n: Simplified Chinese is the source; zh-Hant, English, Japanese, Korean are translations.
 * Text nodes and a few attributes are translated in place by I18N; AI prompt text is never touched.
 */
(() => {
  'use strict';
  const STORE = 'fitting-room-lang';
  const LANGS = [['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文'], ['en', 'English'], ['ja', '日本語'], ['ko', '한국어']];
  const DICT = { en: {}, 'zh-Hant': {}, ja: {}, ko: {} };

  // [source zh-Hans, English, 繁體中文, 日本語, 한국어]
  const add = rows => {
    for (const [zh, en, hant, ja, ko] of rows) {
      if (en) DICT.en[zh] = en;
      if (hant) DICT['zh-Hant'][zh] = hant;
      if (ja) DICT.ja[zh] = ja;
      if (ko) DICT.ko[zh] = ko;
    }
  };

  add([
    /* static / header */
    ['女装模拟器', 'Fitting Room', '女裝模擬器', '女装試着室', '여성복 피팅룸'],
    ['我的虚拟衣橱', 'My virtual closet', '我的虛擬衣櫥', '私のバーチャルワードローブ', '나의 가상 옷장'],
    ['衣橱', 'Closet', '衣櫥', 'クローゼット', '옷장'],
    ['生成设置', 'Generation settings', '生成設定', '生成設定', '생성 설정'],
    ['点击槽位选择单品，中键清空', 'Click a slot to choose items; middle-click clears', '點擊槽位選擇單品，中鍵清空', 'スロットをクリックしてアイテムを選択、中クリックでクリア', '슬롯을 클릭해 아이템 선택, 가운데 클릭으로 비우기'],
    ['当前搭配', 'Current look', '目前搭配', '現在のコーデ', '현재 코디'],
    ['清空槽位', 'Clear slots', '清空槽位', 'クリア', '슬롯 비우기'],
    ['试穿记录', 'Try-on history', '試穿紀錄', '試着履歴', '피팅 기록'],
    ['试穿配置', 'Try-on options', '試穿設定', '試着設定', '피팅 설정'],
    ['加入试穿队列', 'Add to queue', '加入試穿佇列', '試着キューに追加', '피팅 대기열에 추가'],
    ['← 返回', '← Back', '← 返回', '← 戻る', '← 뒤로'],
    ['姿势', 'Poses', '姿勢', 'ポーズ', '포즈'],
    ['单品', 'Items', '單品', 'アイテム', '아이템'],
    ['关闭', 'Close', '關閉', '閉じる', '닫기'],
    ['选择姿势', 'Choose pose', '選擇姿勢', 'ポーズを選択', '포즈 선택'],
    ['语言已切换', 'Language changed', '語言已切換', '言語を切り替えました', '언어가 변경되었습니다'],

    /* slots */
    ['人像', 'Portrait', '人像', '人物', '인물'],
    ['发型', 'Hair', '髮型', 'ヘア', '헤어'],
    ['连衣裙', 'Dress', '連身裙', 'ワンピ', '원피스'],
    ['外套', 'Outerwear', '外套', 'アウター', '아우터'],
    ['上衣', 'Top', '上衣', 'トップス', '상의'],
    ['下装', 'Bottoms', '下半身', 'ボトムス', '하의'],
    ['袜子', 'Socks', '襪子', '靴下', '양말'],
    ['鞋子', 'Shoes', '鞋子', 'シューズ', '신발'],

    /* pose angles */
    ['正面', 'Front', '正面', '正面', '정면'],
    ['俯拍', 'High angle', '俯拍', '俯瞰', '하이앵글'],
    ['仰拍', 'Low angle', '仰拍', 'あおり', '로우앵글'],
    ['侧面', 'Side', '側面', '側面', '측면'],
    ['斜侧', 'Three-quarter', '斜側', '斜め', '대각선'],

    /* pose categories + lines */
    ['站姿', 'Standing', '站姿', '立ち', '서기'],
    ['坐姿', 'Sitting', '坐姿', '座り', '앉기'],
    ['蹲姿', 'Squatting', '蹲姿', 'しゃがみ', '쪼그려 앉기'],
    ['跪立', 'Kneeling', '跪立', '膝立ち', '무릎 서기'],
    ['躺卧', 'Lying', '躺臥', '横たわり', '눕기'],
    ['前倾', 'Leaning', '前傾', '前傾', '앞으로 기울기'],
    ['后仰', 'Reclining', '後仰', '後ろ反り', '뒤로 젖히기'],
    ['扭身', 'Twisting', '扭身', 'ひねり', '몸 비틀기'],
    ['可爱', 'Cute', '可愛', 'かわいい', '귀여움'],
    ['侧坐·鸭子坐', 'Side sit', '側坐·鴨子坐', '横座り・ぺたん座り', '옆으로 앉기·W자 앉기'],
    ['全身·标准', 'Full body', '全身·標準', '全身・標準', '전신·표준'],
    ['full body, solo', 'full body, solo', '全身·單人', '全身・ソロ', '전신·단독'],
    ['upper body, solo', 'upper body, solo', '上半身·單人', '上半身・ソロ', '상반신·단독'],
    ['上半身', 'Upper body', '上半身', '上半身', '상반신'],

    /* system names */
    ['预设', 'Preset', '預設', 'プリセット', '프리셋'],
    ['我的', 'Mine', '我的', 'マイ', '내 것'],
    ['白衬衫日常', 'White shirt daily', '白襯衫日常', '白シャツ', '화이트 셔츠 데일리'],
    ['自由搭配', 'Free mix', '自由搭配', 'フリーコーデ', '자유 조합'],
    ['全部', 'All', '全部', 'すべて', '전체'],
    ['我的姿势', 'My poses', '我的姿勢', 'マイポーズ', '내 포즈'],
    ['无', 'None', '無', 'なし', '없음'],

    /* pose panel */
    ['已选 1 个', '1 selected', '已選 1 個', '1 件選択中', '1개 선택됨'],
    ['已选', 'Selected', '已選', '選択済み', '선택됨'],
    ['未选', 'Not selected', '未選', '未選択', '선택 안 됨'],
    ['添加', 'Add', '新增', '追加', '추가'],
    ['姿势参考', 'Pose reference', '姿勢參考', 'ポーズ参考', '포즈 참고'],
    ['姿势库加载中…', 'Loading pose library…', '姿勢庫載入中…', 'ポーズライブラリを読み込み中…', '포즈 라이브러리 불러오는 중…'],
    ['姿势库无法读取：', 'Could not load pose library: ', '姿勢庫無法讀取：', 'ポーズライブラリを読み込めません：', '포즈 라이브러리를 읽을 수 없습니다: '],
    ['搜索姿势，例如：站姿、坐、可爱', 'Search poses, e.g. standing, sitting, cute', '搜尋姿勢，例如：站姿、坐、可愛', 'ポーズを検索（例：立ち、座り、かわいい）', '포즈 검색 (예: 서기, 앉기, 귀여움)'],
    ['没有匹配的姿势。', 'No matching poses.', '沒有符合的姿勢。', '一致するポーズがありません。', '일치하는 포즈가 없습니다.'],
    ['未知原因', 'Unknown reason', '未知原因', '不明な理由', '알 수 없는 이유'],
    ['! 生成失败', '! Generation failed', '! 生成失敗', '! 生成失敗', '! 생성 실패'],
    ['AI 生成中…', 'AI generating…', 'AI 生成中…', 'AI 生成中…', 'AI 생성 중…'],
    ['生成失败：', 'Generation failed: ', '生成失敗：', '生成失敗：', '생성 실패: '],
    ['重试生成', 'Retry generation', '重試生成', '再生成', '다시 생성'],
    ['重命名', 'Rename', '重新命名', '名前を変更', '이름 변경'],
    ['删除姿势', 'Delete pose', '刪除姿勢', 'ポーズを削除', '포즈 삭제'],

    /* item panels */
    ['预处理失败，请重试', 'Preprocessing failed, please retry', '預處理失敗，請重試', '前処理に失敗しました。再試行してください', '전처리 실패, 다시 시도하세요'],
    ['预处理失败，请重试后再选用。', 'Preprocessing failed; retry before selecting.', '預處理失敗，請重試後再選用。', '前処理に失敗しました。再試行してから選択してください。', '전처리 실패. 다시 시도한 후 선택하세요.'],
    ['AI 预处理中，完成后可选用', 'AI preprocessing; selectable when done', 'AI 預處理中，完成後可選用', 'AI 前処理中。完了後に選択できます', 'AI 전처리 중, 완료 후 선택 가능'],
    ['AI 预处理中…', 'AI preprocessing…', 'AI 預處理中…', 'AI 前処理中…', 'AI 전처리 중…'],
    ['放大浏览', 'Zoom', '放大瀏覽', '拡大表示', '크게 보기'],
    ['放大查看', 'View larger', '放大查看', '拡大して表示', '크게 보기'],
    ['设置', 'Settings', '設定', '設定', '설정'],
    ['删除单品', 'Delete item', '刪除單品', 'アイテムを削除', '아이템 삭제'],
    ['删除记录', 'Delete record', '刪除紀錄', '履歴を削除', '기록 삭제'],
    ['设置单品', 'Item settings', '設定單品', 'アイテム設定', '아이템 설정'],
    ['单品名称', 'Item name', '單品名稱', 'アイテム名', '아이템 이름'],
    ['长度', 'Length', '長度', '丈', '기장'],
    ['未指定', 'Unspecified', '未指定', '指定なし', '미지정'],
    ['补充要求（可选）', 'Additional notes (optional)', '補充要求（選填）', '追加要望（任意）', '추가 요청 (선택)'],
    ['会写入 AI 预处理提示词，用来调整颜色、款式、背景等。', 'Added to the AI preprocessing prompt to adjust color, style, background and more.', '會寫入 AI 預處理提示詞，用來調整顏色、款式、背景等。', 'AI 前処理プロンプトに追加され、色・デザイン・背景などを調整します。', 'AI 전처리 프롬프트에 추가되어 색상, 스타일, 배경 등을 조정합니다.'],
    ['保存后按新的补充要求重新进行 AI 预处理', 'Re-run AI preprocessing with the new notes after saving', '儲存後依新的補充要求重新進行 AI 預處理', '保存後、新しい追加要望で AI 前処理をやり直す', '저장 후 새 추가 요청으로 AI 전처리를 다시 실행'],
    ['请填写单品名称。', 'Please enter an item name.', '請填寫單品名稱。', 'アイテム名を入力してください。', '아이템 이름을 입력하세요.'],
    ['保存', 'Save', '儲存', '保存', '저장'],
    ['请先在「生成设置」配置 API，再重新进行单品 AI 预处理。', 'Configure an API in “Generation settings” before re-running item preprocessing.', '請先在「生成設定」設定 API，再重新進行單品 AI 預處理。', '先に「生成設定」で API を設定してから、アイテムの AI 前処理をやり直してください。', '먼저 "생성 설정"에서 API를 설정한 후 아이템 AI 전처리를 다시 실행하세요.'],
    ['单品设置已保存，正在按补充要求重新预处理', 'Item settings saved; re-preprocessing with the new notes', '單品設定已儲存，正在依補充要求重新預處理', 'アイテム設定を保存しました。追加要望で前処理をやり直します', '아이템 설정 저장됨. 추가 요청으로 전처리를 다시 실행합니다'],
    ['单品设置已保存', 'Item settings saved', '單品設定已儲存', 'アイテム設定を保存しました', '아이템 설정 저장됨'],
    ['重新生成', 'Regenerate', '重新生成', '再生成', '다시 생성'],
    ['请先在「生成设置」配置 API，再重新生成单品图。', 'Configure an API in “Generation settings” before regenerating the item image.', '請先在「生成設定」設定 API，再重新生成單品圖。', '先に「生成設定」で API を設定してから、アイテム画像を再生成してください。', '먼저 "생성 설정"에서 API를 설정한 후 아이템 이미지를 다시 생성하세요.'],
    ['该单品正在预处理中，请稍候。', 'This item is being preprocessed; please wait.', '該單品正在預處理中，請稍候。', 'このアイテムは前処理中です。しばらくお待ちください。', '이 아이템은 전처리 중입니다. 잠시 기다려 주세요.'],
    ['设置已保存，正在重新生成单品图', 'Settings saved; regenerating the item image', '設定已儲存，正在重新生成單品圖', '設定を保存しました。アイテム画像を再生成します', '설정 저장됨. 아이템 이미지를 다시 생성합니다'],

    /* upload / add item + pose */
    ['从文件选择图片', 'Choose an image file', '從檔案選擇圖片', '画像ファイルを選択', '이미지 파일 선택'],
    ['从剪贴板粘贴', 'Paste from clipboard', '從剪貼簿貼上', 'クリップボードから貼り付け', '클립보드에서 붙여넣기'],
    ['请在此窗口按 ⌘V 或 Ctrl+V 粘贴图片。', 'Press ⌘V or Ctrl+V in this window to paste an image.', '請在此視窗按 ⌘V 或 Ctrl+V 貼上圖片。', 'このウィンドウで ⌘V または Ctrl+V を押して画像を貼り付けてください。', '이 창에서 ⌘V 또는 Ctrl+V를 눌러 이미지를 붙여넣으세요.'],
    ['剪贴板里没有图片，请先复制图片或截图。', 'No image in the clipboard; copy an image or take a screenshot first.', '剪貼簿裡沒有圖片，請先複製圖片或截圖。', 'クリップボードに画像がありません。画像をコピーするかスクリーンショットを撮ってください。', '클립보드에 이미지가 없습니다. 먼저 이미지를 복사하거나 스크린샷을 찍으세요.'],
    ['请在此窗口按 ⌘V 或 Ctrl+V 粘贴图片，或选择图片文件。', 'Press ⌘V or Ctrl+V in this window, or choose an image file.', '請在此視窗按 ⌘V 或 Ctrl+V 貼上圖片，或選擇圖片檔案。', 'このウィンドウで ⌘V または Ctrl+V を押すか、画像ファイルを選択してください。', '이 창에서 ⌘V 또는 Ctrl+V를 누르거나 이미지 파일을 선택하세요.'],
    ['也可以直接按 ⌘V 或 Ctrl+V 粘贴图片。', 'You can also press ⌘V or Ctrl+V to paste an image.', '也可以直接按 ⌘V 或 Ctrl+V 貼上圖片。', '⌘V または Ctrl+V で直接貼り付けることもできます。', '⌘V 또는 Ctrl+V로 바로 붙여넣을 수도 있습니다.'],
    ['载入图片后在这里预览', 'Preview appears here after loading an image', '載入圖片後在這裡預覽', '画像を読み込むとここにプレビューされます', '이미지를 불러오면 여기에 미리보기가 표시됩니다'],
    ['补充要求会写入 AI 预处理提示词；保存后自动去除人物与背景、平整衣物并输出 1024×1024 正方形，处理完成前不能选用。', 'Notes go into the AI preprocessing prompt. On save, the app removes people and background, flattens the garment and outputs a 1024×1024 square. The item can be selected once done.', '補充要求會寫入 AI 預處理提示詞；儲存後自動去除人物與背景、平整衣物並輸出 1024×1024 正方形，處理完成前不能選用。', '追加要望は AI 前処理プロンプトに含まれます。保存後に人物・背景を除去し、衣類を整えて 1024×1024 の正方形で出力します。完了まで選択できません。', '추가 요청은 AI 전처리 프롬프트에 포함됩니다. 저장하면 인물과 배경을 제거하고 옷을 정리해 1024×1024 정사각형으로 출력하며, 완료 전까지 선택할 수 없습니다.'],
    ['待添加的单品', 'Item preview', '待新增的單品', '追加予定のアイテム', '추가할 아이템'],
    ['已载入图片，保存后会进行 AI 预处理。', 'Image loaded; AI preprocessing starts after saving.', '已載入圖片，儲存後會進行 AI 預處理。', '画像を読み込みました。保存後に AI 前処理を行います。', '이미지를 불러왔습니다. 저장 후 AI 전처리를 진행합니다.'],
    ['保存并预处理', 'Save and preprocess', '儲存並預處理', '保存して前処理', '저장 후 전처리'],
    ['请添加图片并填写单品名称。', 'Add an image and enter an item name.', '請新增圖片並填寫單品名稱。', '画像を追加し、アイテム名を入力してください。', '이미지를 추가하고 아이템 이름을 입력하세요.'],
    ['请先在「生成设置」配置 API，再进行单品 AI 预处理。', 'Configure an API in “Generation settings” before item AI preprocessing.', '請先在「生成設定」設定 API，再進行單品 AI 預處理。', '先に「生成設定」で API を設定してから、アイテムの AI 前処理を行ってください。', '먼저 "생성 설정"에서 API를 설정한 후 아이템 AI 전처리를 진행하세요.'],
    ['已加入衣橱，正在后台预处理', 'Added to the closet; preprocessing in the background', '已加入衣櫥，正在背景預處理', 'ワードローブに追加しました。バックグラウンドで前処理中です', '옷장에 추가되었습니다. 백그라운드에서 전처리 중입니다'],
    ['添加自定义姿势', 'Add custom pose', '新增自訂姿勢', 'カスタムポーズを追加', '사용자 포즈 추가'],
    ['姿势名称', 'Pose name', '姿勢名稱', 'ポーズ名', '포즈 이름'],
    ['构图', 'Framing', '構圖', '構図', '구도'],
    ['全身', 'Full body', '全身', '全身', '전신'],
    ['例如：侧身站立、双手插腰、一条腿向前。', 'e.g. standing sideways, hands on hips, one leg forward', '例如：側身站立、雙手插腰、一條腿向前。', '例：横向きに立つ、両手を腰に当てる、片脚を前に出す', '예: 옆으로 서기, 양손을 허리에, 한쪽 다리 앞으로'],
    ['请上传单人、姿势清晰的照片。保存后生成 5 个角度的黑白人体结构线稿（面部留白）。选「全身」：半身照会自动补齐统一站姿；选「上半身」：只绘制到腰部，不补下半身。处理完成前不能选用。', 'Upload a clear photo of one person. On save, five black-and-white body-structure line drawings are generated with a blank face. Full body: an upper-body photo gets a consistent lower-body stance. Upper body: only head to waist is drawn, with no lower body. Not selectable until done.', '請上傳單人、姿勢清晰的照片。儲存後生成 5 個角度的黑白人體結構線稿（面部留白）。選「全身」：半身照會自動補齊統一站姿；選「上半身」：只繪製到腰部，不補下半身。處理完成前不能選用。', '1 人の人物がはっきり写った写真をアップロードしてください。保存後、5 アングルの白黒ボディ構造線画（顔は空白）を生成します。「全身」：上半身の写真は統一した下半身の立ち姿を補完します。「上半身」：腰までのみ描画し、下半身は描きません。完了まで選択できません。', '한 사람이 선명하게 나온 사진을 업로드하세요. 저장하면 5개 각도의 흑백 인체 구조 선화(얼굴 여백)를 생성합니다. 전신: 상반신 사진은 일관된 하반신 자세로 보정합니다. 상반신: 허리까지만 그리고 하반신은 그리지 않습니다. 완료 전까지 선택할 수 없습니다.'],
    ['待添加的姿势', 'Pose preview', '待新增的姿勢', '追加予定のポーズ', '추가할 포즈'],
    ['已载入图片，保存后会生成姿势线稿。', 'Image loaded; the pose line art will be generated after saving.', '已載入圖片，儲存後會生成姿勢線稿。', '画像を読み込みました。保存後にポーズ線画を生成します。', '이미지를 불러왔습니다. 저장 후 포즈 선화를 생성합니다.'],
    ['保存并生成', 'Save and generate', '儲存並生成', '保存して生成', '저장 후 생성'],
    ['请添加图片并填写姿势名称。', 'Add an image and enter a pose name.', '請新增圖片並填寫姿勢名稱。', '画像を追加し、ポーズ名を入力してください。', '이미지를 추가하고 포즈 이름을 입력하세요.'],
    ['请先在「生成设置」配置 API，再生成自定义姿势。', 'Configure an API in “Generation settings” before generating a custom pose.', '請先在「生成設定」設定 API，再生成自訂姿勢。', '先に「生成設定」で API を設定してから、カスタムポーズを生成してください。', '먼저 "생성 설정"에서 API를 설정한 후 사용자 포즈를 생성하세요.'],
    ['已加入我的姿势，正在后台生成线稿', 'Added to My poses; generating line art in the background', '已加入我的姿勢，正在背景生成線稿', 'マイポーズに追加しました。バックグラウンドで線画を生成中です', '내 포즈에 추가되었습니다. 백그라운드에서 선화를 생성 중입니다'],
    ['重命名姿势', 'Rename pose', '重新命名姿勢', 'ポーズ名を変更', '포즈 이름 변경'],
    ['请填写姿势名称。', 'Please enter a pose name.', '請填寫姿勢名稱。', 'ポーズ名を入力してください。', '포즈 이름을 입력하세요.'],
    ['姿势名称已更新', 'Pose name updated', '姿勢名稱已更新', 'ポーズ名を更新しました', '포즈 이름이 업데이트되었습니다'],
    ['选择文件', 'Choose file', '選擇檔案', 'ファイルを選択', '파일 선택'],
    ['未选择文件', 'No file selected', '未選擇檔案', 'ファイル未選択', '선택된 파일 없음'],
    ['图片读取失败', 'Could not read the image', '圖片讀取失敗', '画像を読み込めません', '이미지를 읽을 수 없습니다'],
    ['图片编码失败', 'Could not encode the image', '圖片編碼失敗', '画像をエンコードできません', '이미지를 인코딩할 수 없습니다']
  ]);

  add([
    /* settings + backup */
    ['打包中…', 'Packing…', '打包中…', 'パッケージ中…', '패키징 중…'],
    ['备份已导出（{0}）', 'Backup exported ({0})', '備份已匯出（{0}）', 'バックアップを書き出しました（{0}）', '백업을 내보냈습니다 ({0})'],
    ['正在读取备份…', 'Reading backup…', '正在讀取備份…', 'バックアップを読み込み中…', '백업 읽는 중…'],
    ['备份文件不是有效的 JSON。', 'The backup file is not valid JSON.', '備份檔案不是有效的 JSON。', 'バックアップファイルが有効な JSON ではありません。', '백업 파일이 올바른 JSON이 아닙니다.'],
    ['不是有效的衣橱备份文件。', 'Not a valid wardrobe backup file.', '不是有效的衣櫥備份檔案。', '有効なワードローブのバックアップではありません。', '올바른 옷장 백업 파일이 아닙니다.'],
    ['导入会覆盖当前浏览器里的全部衣橱数据，确定继续？', 'Importing overwrites all wardrobe data in this browser. Continue?', '匯入會覆蓋目前瀏覽器裡的全部衣櫥資料，確定繼續？', 'インポートするとこのブラウザの衣櫥データがすべて上書きされます。続行しますか？', '가져오면 이 브라우저의 모든 옷장 데이터가 덮어씌워집니다. 계속할까요?'],
    ['已取消导入。', 'Import cancelled.', '已取消匯入。', 'インポートをキャンセルしました。', '가져오기를 취소했습니다.'],
    ['正在写入本地数据…', 'Writing local data…', '正在寫入本機資料…', 'ローカルデータを書き込み中…', '로컬 데이터를 쓰는 중…'],
    ['导入完成，正在刷新…', 'Import complete; refreshing…', '匯入完成，正在重新整理…', 'インポート完了。再読み込み中…', '가져오기 완료. 새로고침 중…'],
    ['备份已导入，正在刷新', 'Backup imported; refreshing', '備份已匯入，正在重新整理', 'バックアップをインポートしました。再読み込み中', '백업을 가져왔습니다. 새로고침 중'],
    ['导入失败：{0}', 'Import failed: {0}', '匯入失敗：{0}', 'インポート失敗：{0}', '가져오기 실패: {0}'],
    ['确定清除全部本地数据？此操作不可恢复。', 'Clear all local data? This cannot be undone.', '確定清除全部本機資料？此操作無法復原。', 'ローカルデータをすべて削除しますか？この操作は取り消せません。', '모든 로컬 데이터를 삭제할까요? 되돌릴 수 없습니다.'],
    ['再次确认：将删除衣橱、自定义姿势、试穿记录、当前搭配、生成设置和 API Key。', 'Confirm again: this deletes the wardrobe, custom poses, try-on history, current look, generation settings and API key.', '再次確認：將刪除衣櫥、自訂姿勢、試穿紀錄、目前搭配、生成設定和 API Key。', '再確認：ワードローブ、カスタムポーズ、試着履歴、現在のコーデ、生成設定、API キーが削除されます。', '다시 확인: 옷장, 사용자 포즈, 피팅 기록, 현재 코디, 생성 설정 및 API 키가 삭제됩니다.'],
    ['删除数据库失败', 'Failed to delete the database', '刪除資料庫失敗', 'データベースの削除に失敗しました', '데이터베이스 삭제 실패'],
    ['数据库被其他页面占用，请关闭其他标签页后重试', 'The database is in use by another page; close other tabs and retry', '資料庫被其他頁面占用，請關閉其他分頁後重試', 'データベースが他のページで使用中です。他のタブを閉じて再試行してください', '데이터베이스가 다른 페이지에서 사용 중입니다. 다른 탭을 닫고 다시 시도하세요.'],
    ['已清除全部本地数据，正在刷新', 'All local data cleared; refreshing', '已清除全部本機資料，正在重新整理', 'ローカルデータをすべて削除しました。再読み込み中', '모든 로컬 데이터가 삭제되었습니다. 새로고침 중'],
    ['清除失败：{0}', 'Clear failed: {0}', '清除失敗：{0}', '削除失敗：{0}', '삭제 실패: {0}'],
    ['导出失败：{0}', 'Export failed: {0}', '匯出失敗：{0}', '書き出し失敗：{0}', '내보내기 실패: {0}'],
    ['服务商', 'Provider', '服務商', 'プロバイダー', '제공업체'],
    ['模型', 'Model', '模型', 'モデル', '모델'],
    ['没有 Key？去 VibeShell 获取', 'No key? Get one at VibeShell', '沒有 Key？去 VibeShell 取得', 'キーがありませんか？VibeShell で取得', '키가 없나요? VibeShell에서 받으세요'],
    ['显示', 'Show', '顯示', '表示', '표시'],
    ['隐藏', 'Hide', '隱藏', '非表示', '숨기기'],
    ['接口协议（自定义中转）', 'API protocol (custom relay)', '介面協定（自訂中轉）', 'API プロトコル（カスタム中継）', 'API 프로토콜 (사용자 중계)'],
    ['images/generations（JSON 多图）', 'images/generations (JSON, multiple images)', 'images/generations（JSON 多圖）', 'images/generations（JSON・複数画像）', 'images/generations (JSON, 다중 이미지)'],
    ['图片字段名（自定义 edits）', 'Image field name (custom edits)', '圖片欄位名（自訂 edits）', '画像フィールド名（カスタム edits）', '이미지 필드 이름 (사용자 edits)'],
    ['通过本站 /api/proxy 转发（解决 CORS）', 'Forward through /api/proxy (CORS)', '透過本站 /api/proxy 轉發（解決 CORS）', 'このサイトの /api/proxy 経由で転送（CORS 対策）', '이 사이트의 /api/proxy로 전달 (CORS 해결)'],
    ['代理需要服务端支持：本地用 server.py，Cloudflare Pages 用 functions/api/proxy.js。', 'The proxy needs server support: server.py locally, functions/api/proxy.js on Cloudflare Pages.', '代理需要伺服器支援：本機用 server.py，Cloudflare Pages 用 functions/api/proxy.js。', 'プロキシにはサーバー側の対応が必要です。ローカルは server.py、Cloudflare Pages は functions/api/proxy.js。', '프록시는 서버 지원이 필요합니다. 로컬은 server.py, Cloudflare Pages는 functions/api/proxy.js.'],
    ['仅跨域受限时需要，需服务端支持。', 'Only needed when CORS blocks requests; requires server support.', '僅跨域受限時需要，需伺服器支援。', 'クロスオリジン制限時のみ必要。サーバー側の対応が必要です。', 'CORS 제한 시에만 필요하며 서버 지원이 필요합니다.'],
    ['在本机保存密钥（localStorage）', 'Save the key in this browser (localStorage)', '在本機儲存金鑰（localStorage）', 'この端末にキーを保存（localStorage）', '이 기기에 키 저장 (localStorage)'],
    ['取消勾选则只在本次页面会话中使用。', 'Uncheck to keep it only for this page session.', '取消勾選則只在本次頁面工作階段中使用。', 'チェックを外すと今回のページセッションでのみ使用します。', '체크 해제 시 이번 페이지 세션에서만 사용합니다.'],
    ['默认填入 VibeShell 示例中转，可直接改成你自己的地址。', 'The VibeShell demo relay is filled in by default; replace it with your own address anytime.', '預設填入 VibeShell 範例中轉，可直接改成你自己的位址。', '既定で VibeShell のサンプル中継が入ります。自分のアドレスに変更できます。', '기본으로 VibeShell 예시 중계가 입력됩니다. 자신의 주소로 바꿀 수 있습니다.'],
    ['使用 {0} 官方地址，不可修改；需要中转请选择「自定义中转」。', 'Uses the official {0} address and cannot be changed; choose Custom relay to use a relay.', '使用 {0} 官方位址，不可修改；需要中轉請選擇「自訂中轉」。', '{0} の公式アドレスを使用します。変更はできません。中継を使うには「カスタム中継」を選んでください。', '{0} 공식 주소를 사용하며 변경할 수 없습니다. 중계를 사용하려면 "사용자 중계"를 선택하세요.'],
    ['测试连接', 'Test connection', '測試連線', '接続テスト', '연결 테스트'],
    ['正在连接…', 'Connecting…', '正在連線…', '接続中…', '연결 중…'],
    ['清除密钥', 'Clear key', '清除金鑰', 'キーを削除', '키 삭제'],
    ['已清除密钥', 'Key cleared', '已清除金鑰', 'キーを削除しました', '키가 삭제되었습니다'],
    ['导出或导入本机的全部数据，包括单品图片、自定义姿势、试穿记录、当前搭配和生成设置；不包含 API Key。', 'Export or import all local data, including item images, custom poses, try-on history, the current look and generation settings. API keys are not included.', '匯出或匯入本機的全部資料，包括單品圖片、自訂姿勢、試穿紀錄、目前搭配和生成設定；不包含 API Key。', 'アイテム画像、カスタムポーズ、試着履歴、現在のコーデ、生成設定など、この端末の全データを書き出し／読み込みします。API キーは含まれません。', '아이템 이미지, 사용자 포즈, 피팅 기록, 현재 코디, 생성 설정 등 이 기기의 모든 데이터를 내보내기/가져오기합니다. API 키는 포함되지 않습니다.'],
    ['导出备份', 'Export backup', '匯出備份', 'バックアップを書き出し', '백업 내보내기'],
    ['生成一个 JSON 文件，建议定期保存。', 'Creates a JSON file; save it regularly.', '產生一個 JSON 檔案，建議定期保存。', 'JSON ファイルを生成します。定期的な保存をおすすめします。', 'JSON 파일을 생성합니다. 정기적으로 저장하세요.'],
    ['导出全部数据', 'Export all data', '匯出全部資料', 'すべてのデータを書き出し', '모든 데이터 내보내기'],
    ['导入备份', 'Import backup', '匯入備份', 'バックアップをインポート', '백업 가져오기'],
    ['用备份文件覆盖当前浏览器的全部数据。', 'Overwrites all data in this browser with the backup file.', '用備份檔案覆蓋目前瀏覽器的全部資料。', 'バックアップファイルでこのブラウザの全データを上書きします。', '백업 파일로 이 브라우저의 모든 데이터를 덮어씁니다.'],
    ['选择备份文件', 'Choose a backup file', '選擇備份檔案', 'バックアップファイルを選択', '백업 파일 선택'],
    ['清除全部数据', 'Clear all data', '清除全部資料', 'すべてのデータを削除', '모든 데이터 삭제'],
    ['危险操作', 'Danger zone', '危險操作', '危険な操作', '위험 작업'],
    ['清除后不可恢复：衣橱、自定义姿势、试穿记录、当前搭配、生成设置和 API Key 都会被删除。', 'This cannot be undone: the wardrobe, custom poses, try-on history, current look, generation settings and API key will all be deleted.', '清除後無法復原：衣櫥、自訂姿勢、試穿紀錄、目前搭配、生成設定和 API Key 都會被刪除。', '削除後は復元できません。ワードローブ、カスタムポーズ、試着履歴、現在のコーデ、生成設定、API キーがすべて削除されます。', '삭제 후 되돌릴 수 없습니다: 옷장, 사용자 포즈, 피팅 기록, 현재 코디, 생성 설정 및 API 키가 모두 삭제됩니다.'],
    ['API 服务', 'API service', 'API 服務', 'API サービス', 'API 서비스'],
    ['数据备份', 'Data backup', '資料備份', 'データバックアップ', '데이터 백업'],
    ['应用设置', 'Apply settings', '套用設定', '設定を適用', '설정 적용'],
    ['自定义中转需要填写 Base URL。', 'Custom relay requires a Base URL.', '自訂中轉需要填寫 Base URL。', 'カスタム中継には Base URL が必要です。', '사용자 중계에는 Base URL이 필요합니다.'],
    ['API 设置已保存', 'API settings saved', 'API 設定已儲存', 'API 設定を保存しました', 'API 설정이 저장되었습니다'],
    ['已保存设置（未填写密钥）', 'Settings saved (no key entered)', '已儲存設定（未填寫金鑰）', '設定を保存しました（キー未入力）', '설정 저장됨 (키 미입력)'],

    /* try-on form + history/gallery */
    ['请先在「生成设置」填写 API Key。', 'Enter an API key in “Generation settings” first.', '請先在「生成設定」填寫 API Key。', '先に「生成設定」で API キーを入力してください。', '먼저 "생성 설정"에서 API 키를 입력하세요.'],
    ['请检查图片是否可用', 'Please check that the image is usable', '請檢查圖片是否可用', '画像が使用可能か確認してください', '이미지를 사용할 수 있는지 확인하세요'],
    ['请先选择至少一件服装单品', 'Select at least one clothing item first', '請先選擇至少一件服裝單品', '先に服裝アイテムを 1 点以上選択してください', '먼저 의류 아이템을 하나 이상 선택하세요'],
    ['试穿这套搭配', 'Try on this look', '試穿這套搭配', 'このコーデを試着', '이 코디를 피팅'],
    ['加入试穿队列', 'Add to try-on queue', '加入試穿佇列', '試着キューに追加', '피팅 대기열에 추가'],
    ['请填写试穿提示词，或点击「重新生成提示词」。', 'Enter a try-on prompt or click “Regenerate prompt”.', '請填寫試穿提示詞，或點擊「重新生成提示詞」。', '試着プロンプトを入力するか、「プロンプトを再生成」をクリックしてください。', '피팅 프롬프트를 입력하거나 "프롬프트 다시 생성"을 클릭하세요.'],
    ['已加入试穿队列，完成后会保存到试穿记录', 'Added to the try-on queue; the result will be saved to history', '已加入試穿佇列，完成後會儲存到試穿紀錄', '試着キューに追加しました。完了後、試着履歴に保存されます', '피팅 대기열에 추가되었습니다. 완료 후 피팅 기록에 저장됩니다'],
    ['当前姿势：{0}', 'Current pose: {0}', '目前姿勢：{0}', '現在のポーズ：{0}', '현재 포즈: {0}'],
    ['将使用所选人像、姿势和单品生成真人试穿图。', 'Generates a photorealistic try-on from the selected portrait, pose and items.', '將使用所選人像、姿勢和單品生成真人試穿圖。', '選択したポートレート、ポーズ、アイテムでリアルな試着画像を生成します。', '선택한 인물, 포즈, 아이템으로 실사 피팅 이미지를 생성합니다.'],
    ['将使用当前白模、所选姿势和单品生成真人试穿图。', 'Generates a photorealistic try-on from the mannequin, the selected pose and items.', '將使用目前白模、所選姿勢和單品生成真人試穿圖。', '現在のマネキン、選択したポーズ、アイテムでリアルな試着画像を生成します。', '현재 마네킹, 선택한 포즈, 아이템으로 실사 피팅 이미지를 생성합니다.'],
    ['英文（推荐）', 'English (recommended)', '英文（推薦）', '英語（推奨）', '영어 (권장)'],
    ['中文', 'Chinese', '中文', '中国語', '중국어'],
    ['画面风格', 'Style', '畫面風格', 'スタイル', '화면 스타일'],
    ['画幅', 'Aspect ratio', '畫幅', 'アスペクト比', '화면 비율'],
    ['提示词语言', 'Prompt language', '提示詞語言', 'プロンプト言語', '프롬프트 언어'],
    ['减少误拦截（发送前改写为中性电商描述）', 'Reduce false blocks (rewrite to neutral e-commerce wording before sending)', '減少誤攔截（傳送前改寫為中性電商描述）', '誤検出を減らす（送信前に中立的なEC向け表現へ書き換え）', '오탐 차단 줄이기 (전송 전 중립적인 이커머스 문구로 재작성)'],
    ['补充要求，例如：保留原来的发型和妆容；不要改变背景。', 'Additional notes, e.g. keep the original hairstyle and makeup; do not change the background.', '補充要求，例如：保留原本的髮型和妝容；不要改變背景。', '追加要望（例：元のヘアスタイルとメイクを保つ、背景を変えない）', '추가 요청, 예: 원래 헤어스타일과 메이크업 유지; 배경 변경 금지.'],
    ['补充要求（可选，随记录保存）', 'Additional notes (optional, saved with the record)', '補充要求（選填，隨紀錄儲存）', '追加要望（任意、履歴と一緒に保存）', '추가 요청 (선택, 기록과 함께 저장)'],
    ['重新生成提示词', 'Regenerate prompt', '重新生成提示詞', 'プロンプトを再生成', '프롬프트 다시 생성'],
    ['已按当前选择重新生成', 'Regenerated from the current selection', '已依目前選擇重新生成', '現在の選択で再生成しました', '현재 선택으로 다시 생성했습니다'],
    ['复制', 'Copy', '複製', 'コピー', '복사'],
    ['提示词已复制', 'Prompt copied', '提示詞已複製', 'プロンプトをコピーしました', '프롬프트가 복사되었습니다'],
    ['复制失败，请手动选择文本', 'Copy failed; select the text manually', '複製失敗，請手動選取文字', 'コピーに失敗しました。テキストを手動で選択してください', '복사 실패. 텍스트를 직접 선택하세요.'],
    ['试穿提示词（自动合成，可编辑）', 'Try-on prompt (auto-composed, editable)', '試穿提示詞（自動合成，可編輯）', '試着プロンプト（自動合成・編集可）', '피팅 프롬프트 (자동 생성, 편집 가능)'],
    ['图片浏览插件加载失败', 'Failed to load the image viewer plugin', '圖片瀏覽外掛載入失敗', '画像ビューアプラグインを読み込めません', '이미지 뷰어 플러그인을 불러올 수 없습니다'],
    ['当时的搭配', 'Items in this look', '當時的搭配', '当時のコーデ', '당시 코디'],
    ['加载穿搭', 'Load this look', '載入穿搭', 'このコーデを読み込む', '이 코디 불러오기'],
    ['查看当时的提示词', 'View prompt', '查看當時的提示詞', '当時のプロンプトを見る', '당시 프롬프트 보기'],
    ['已载入记录中的搭配', 'Loaded the look from this record', '已載入紀錄中的搭配', '履歴のコーデを読み込みました', '기록의 코디를 불러왔습니다'],
    ['上次预处理未完成，请重试', 'Previous preprocessing did not finish; please retry', '上次預處理未完成，請重試', '前回の前処理が完了していません。再試行してください', '이전 전처리가 완료되지 않았습니다. 다시 시도하세요.'],
    ['上次生成未完成，请重试', 'Previous generation did not finish; please retry', '上次生成未完成，請重試', '前回の生成が完了していません。再試行してください', '이전 생성이 완료되지 않았습니다. 다시 시도하세요.'],
    ['衣橱无法读取。请允许浏览器存储后刷新。', 'Could not read the closet. Allow browser storage and reload.', '衣櫥無法讀取。請允許瀏覽器儲存後重新整理。', 'ワードローブを読み込めません。ブラウザのストレージを許可して再読み込みしてください。', '옷장을 읽을 수 없습니다. 브라우저 저장소를 허용한 후 새로고침하세요.'],
    ['正在读取图片…', 'Reading image…', '正在讀取圖片…', '画像を読み込み中…', '이미지 읽는 중…'],
    ['请先选择一张照片。', 'Please choose a photo first.', '請先選擇一張照片。', '先に写真を選択してください。', '먼저 사진을 선택하세요.'],
    ['请选择小于 25 MB 的图片。', 'Choose an image smaller than 25 MB.', '請選擇小於 25 MB 的圖片。', '25 MB 未満の画像を選択してください。', '25MB 미만의 이미지를 선택하세요.'],
    ['重试预处理', 'Retry preprocessing', '重試預處理', '前処理を再試行', '전처리 다시 시도'],
    ['已重新开始预处理', 'Preprocessing restarted', '已重新開始預處理', '前処理を再開しました', '전처리를 다시 시작했습니다'],
    ['AI 预处理完成后才能选用。', 'Available after AI preprocessing.', 'AI 預處理完成後才能選用。', 'AI 前処理の完了後に選択できます。', 'AI 전처리 완료 후 선택할 수 있습니다.'],
    ['取消选用', 'Deselect', '取消選用', '選択解除', '선택 해제'],
    ['选用此单品', 'Use this item', '選用此單品', 'このアイテムを選択', '이 아이템 사용'],
    ['已取消选用', 'Deselected', '已取消選用', '選択を解除しました', '선택 해제됨'],
    ['已清空所有槽位', 'All slots cleared', '已清空所有槽位', 'すべてのスロットをクリアしました', '모든 슬롯을 비웠습니다'],
    ['已删除试穿记录', 'Try-on record deleted', '已刪除試穿紀錄', '試着履歴を削除しました', '피팅 기록이 삭제되었습니다'],
    ['左键选择，中键清空', 'Left-click to select; middle-click to clear', '左鍵選擇，中鍵清空', '左クリックで選択、中クリックでクリア', '왼쪽 클릭으로 선택, 가운데 클릭으로 비우기'],
    ['试穿后，你可以在这里找回效果图和当时的单品。', 'After a try-on, find the result and the items used here.', '試穿後，你可以在這裡找回效果圖和當時的單品。', '試着後、ここで結果画像と使用アイテムを確認できます。', '피팅 후 여기에서 결과 이미지와 당시 아이템을 확인할 수 있습니다.'],
    ['生成中…', 'Generating…', '生成中…', '生成中…', '생성 중…'],
    ['生成失败', 'Failed', '生成失敗', '生成失敗', '생성 실패'],
    ['排队中…', 'Queued…', '排隊中…', '待機中…', '대기 중…'],
    ['点击查看大图', 'Click to view', '點擊查看大圖', 'クリックで拡大', '클릭하여 크게 보기'],
    ['重新加载', 'Reload', '重新載入', '再読み込み', '다시 불러오기'],
    ['处理中…', 'Working…', '處理中…', '処理中…', '처리 중…'],
    ['例如：换成微笑、改成短发、去掉眼镜、背景换成浅灰色。', 'e.g. smile, short hair, remove glasses, light grey background', '例如：換成微笑、改成短髮、去掉眼鏡、背景換成淺灰色。', '例：笑顔にする、ショートヘアにする、眼鏡を外す、背景を薄いグレーにする', '예: 미소 짓기, 단발로 변경, 안경 제거, 배경을 연회색으로'],
    ['例如：换成棕色、剪短一点、增加层次。', 'e.g. brown, a bit shorter, more layers', '例如：換成棕色、剪短一點、增加層次。', '例：茶色にする、少し短くする、レイヤーを増やす', '예: 갈색으로, 조금 짧게, 층 더하기'],
    ['例如：把颜色改成雾霾蓝、改成短袖、去掉腰带。', 'e.g. change the color to dusty blue, short sleeves, remove the belt', '例如：把顏色改成霧霾藍、改成短袖、去掉腰帶。', '例：色をくすみブルーにする、半袖にする、ベルトを外す', '예: 색상을 더스티 블루로, 반소매로, 벨트 제거']
  ]);

  add([
    /* provider / style / length / aspect labels */
    ['豆包 Seedream', 'Doubao Seedream', '豆包 Seedream', 'Doubao Seedream', '더우바오 Seedream'],
    ['自定义中转', 'Custom relay', '自訂中轉', 'カスタム中継', '사용자 중계'],
    ['照片质感', 'Natural photo', '照片質感', '写真の質感', '사진 질감'],
    ['随手日常拍摄', 'Casual snapshot', '隨手日常拍攝', '日常スナップ', '일상 스냅'],
    ['影棚大片', 'Studio editorial', '影棚大片', 'スタジオ編集', '스튜디오 화보'],
    ['城市街拍', 'City street', '城市街拍', 'シティストリート', '도시 스트리트'],
    ['电商白底', 'E-commerce white', '電商白底', 'EC 白背景', '이커머스 흰 배경'],
    ['胶片氛围', 'Film mood', '膠片氛圍', 'フィルムの雰囲気', '필름 무드'],
    ['动漫插画', 'Anime illustration', '動漫插畫', 'アニメイラスト', '애니메이션 일러스트'],
    ['超短（大腿根部）', 'Micro (upper thigh)', '超短（大腿根部）', '超短（太もも付け根）', '초미니 (허벅지 뿌리)'],
    ['短款（膝上）', 'Mini (above knee)', '短款（膝上）', 'ミニ（膝上）', '미니 (무릎 위)'],
    ['及膝', 'Knee length', '及膝', '膝丈', '무릎 길이'],
    ['中长', 'Midi', '中長', 'ミディ', '미디'],
    ['长款', 'Maxi', '長款', 'ロング', '맥시'],
    ['短款/露脐 Crop Top', 'Cropped', '短款/露臍 Crop Top', 'クロップド', '크롭탑'],
    ['肚脐长度 Navel', 'Navel length', '肚臍長度 Navel', 'へそ丈', '배꼽 길이'],
    ['腰部长度 Waist', 'Waist length', '腰部長度 Waist', 'ウエスト丈', '허리 길이'],
    ['高臀长度 High Hip', 'High-hip length', '高臀長度 High Hip', 'ハイヒップ丈', '하이힙 길이'],
    ['臀部长度 Hip', 'Hip length', '臀部長度 Hip', 'ヒップ丈', '힙 길이'],
    ['2:3 竖图（推荐全身）', '2:3 portrait (full body)', '2:3 直圖（推薦全身）', '2:3 縦（全身推奨）', '2:3 세로 (전신 권장)'],
    ['3:4 竖图', '3:4 portrait', '3:4 直圖', '3:4 縦', '3:4 세로'],
    ['1:1 方图', '1:1 square', '1:1 方形', '1:1 正方形', '1:1 정사각형'],
    ['4:3 横图', '4:3 landscape', '4:3 橫圖', '4:3 横', '4:3 가로'],
    ['16:9 横图', '16:9 landscape', '16:9 橫圖', '16:9 横', '16:9 가로'],
    ['自动', 'Auto', '自動', '自動', '자동'],

    /* safety categories + API errors */
    ['涉及未成年人', 'Minors', '涉及未成年人', '未成年', '미성년자'],
    ['性感/暴露内容', 'Sexual/suggestive content', '性感/暴露內容', '性的・露出内容', '성적/노출 콘텐츠'],
    ['暴力或血腥', 'Violence or gore', '暴力或血腥', '暴力・グロ', '폭력 또는 고어'],
    ['自残', 'Self-harm', '自殘', '自傷', '자해'],
    ['仇恨', 'Hate', '仇恨', 'ヘイト', '혐오'],
    ['骚扰', 'Harassment', '騷擾', 'ハラスメント', '괴롭힘'],
    ['危险或违法内容', 'Dangerous or illegal content', '危險或違法內容', '危険・違法コンテンツ', '위험 또는 불법 콘텐츠'],
    ['个人隐私信息', 'Personal information', '個人隱私資訊', '個人情報', '개인정보'],
    ['版权内容', 'Copyrighted content', '版權內容', '著作権コンテンツ', '저작권 콘텐츠'],
    ['请先填写 Base URL。', 'Enter a Base URL first.', '請先填寫 Base URL。', '先に Base URL を入力してください。', '먼저 Base URL을 입력하세요.'],
    ['结果图片无法在浏览器中下载，请直接打开：{0}', 'The result image cannot be downloaded in the browser. Open it directly: {0}', '結果圖片無法在瀏覽器中下載，請直接開啟：{0}', '結果画像をブラウザでダウンロードできません。直接開いてください：{0}', '결과 이미지를 브라우저에서 다운로드할 수 없습니다. 직접 여세요: {0}'],
    ['请先填写 API Key', 'Enter an API key first', '請先填寫 API Key', '先に API キーを入力してください', '먼저 API 키를 입력하세요'],
    ['自定义中转需要填写 Base URL', 'Custom relay requires a Base URL', '自訂中轉需要填寫 Base URL', 'カスタム中継には Base URL が必要です', '사용자 중계에는 Base URL이 필요합니다'],
    ['被服务商的安全审核拦下了', 'Blocked by the provider safety review', '被服務商的安全審核攔下了', 'プロバイダーの安全審査でブロックされました', '제공업체의 안전 심사에서 차단되었습니다'],
    ['，原因是', ', reason: ', '，原因是', '、理由：', ', 이유: '],
    ['真人照片配泳装、内衣、露背等较暴露的服装最容易被拦，OpenAI 最严，Gemini 和豆包相对宽松。可以换一家服务商，或换一套遮挡更多的服装。', 'Real photos with swimwear, lingerie or backless outfits are most likely to be blocked. OpenAI is strictest; Gemini and Doubao are more permissive. Try another provider or an outfit with more coverage.', '真人照片配泳裝、內衣、露背等較暴露的服裝最容易被攔，OpenAI 最嚴，Gemini 和豆包相對寬鬆。可以換一家服務商，或換一套遮擋更多的服裝。', '真人写真に水着・下着・背中開きなど露出の多い服裝はブロックされやすいです。OpenAI が最も厳しく、Gemini と Doubao は比較的緩めです。別のプロバイダーか、露出の少ない服裝をお試しください。', '실사 사진에 수영복, 속옷, 등 노출 의상이 있으면 차단되기 쉽습니다. OpenAI가 가장 엄격하고 Gemini와 Doubao는 비교적 관대합니다. 다른 제공업체나 노출이 적은 의상을 사용해 보세요.'],
    ['请求参数有误：常见原因是模型不支持参考图、画幅尺寸不对或图片格式不支持，可换个模型或画幅再试', 'Invalid request: the model may not support reference images, or the aspect ratio/image format is unsupported. Try another model or aspect ratio.', '請求參數有誤：常見原因是模型不支援參考圖、畫幅尺寸不對或圖片格式不支援，可換個模型或畫幅再試', 'リクエストパラメータが不正です。モデルが参照画像に対応していない、アスペクト比や画像形式が非対応などの可能性があります。別のモデルやアスペクト比をお試しください。', '요청 매개변수가 올바르지 않습니다. 모델이 참조 이미지를 지원하지 않거나 화면 비율/이미지 형식이 지원되지 않을 수 있습니다. 다른 모델이나 비율로 시도하세요.'],
    ['密钥无效或已过期，请检查 API Key', 'Invalid or expired key. Check your API key.', '金鑰無效或已過期，請檢查 API Key', 'キーが無効か期限切れです。API キーを確認してください。', '키가 유효하지 않거나 만료되었습니다. API 키를 확인하세요.'],
    ['没有权限：密钥无此模型权限、账户未验证，或所在地区不受支持', 'Permission denied: the key lacks access to this model, the account is unverified, or the region is unsupported.', '沒有權限：金鑰無此模型權限、帳戶未驗證，或所在地區不受支援', '権限がありません。キーにこのモデルの権限がない、アカウントが未認証、または地域が非対応です。', '권한이 없습니다. 키에 이 모델 권한이 없거나 계정이 인증되지 않았거나 지역이 지원되지 않습니다.'],
    ['地址或模型不存在：请检查 Base URL 和模型名', 'Endpoint or model not found. Check the Base URL and model name.', '位址或模型不存在：請檢查 Base URL 和模型名', 'アドレスまたはモデルが存在しません。Base URL とモデル名を確認してください。', '주소 또는 모델을 찾을 수 없습니다. Base URL과 모델 이름을 확인하세요.'],
    ['图片太大，请换一张更小的照片', 'Image too large. Try a smaller photo.', '圖片太大，請換一張更小的照片', '画像が大きすぎます。より小さい写真をお試しください。', '이미지가 너무 큽니다. 더 작은 사진을 사용하세요.'],
    ['请求过于频繁或额度已用完，请稍后再试或检查账户余额', 'Too many requests or quota exhausted. Retry later or check your balance.', '請求過於頻繁或額度已用完，請稍後再試或檢查帳戶餘額', 'リクエストが多すぎるか利用枠が不足しています。後で再試行するか残高を確認してください。', '요청이 너무 많거나 할당량이 소진되었습니다. 나중에 다시 시도하거나 잔액을 확인하세요.'],
    ['服务商内部错误，请稍后重试', 'Provider internal error. Please retry.', '服務商內部錯誤，請稍後重試', 'プロバイダー内部エラーです。後で再試行してください。', '제공업체 내부 오류입니다. 나중에 다시 시도하세요.'],
    ['网关错误（中转服务不可用）', 'Gateway error (relay unavailable)', '閘道錯誤（中轉服務不可用）', 'ゲートウェイエラー（中継サービス利用不可）', '게이트웨이 오류 (중계 서비스 사용 불가)'],
    ['服务暂时不可用，请稍后重试', 'Service temporarily unavailable. Please retry.', '服務暫時不可用，請稍後重試', 'サービスが一時的に利用できません。後で再試行してください。', '서비스를 일시적으로 사용할 수 없습니다. 나중에 다시 시도하세요.'],
    ['服务商响应超时，请重试', 'Provider response timed out. Please retry.', '服務商回應逾時，請重試', 'プロバイダーの応答がタイムアウトしました。再試行してください。', '제공업체 응답 시간이 초과되었습니다. 다시 시도하세요.'],
    ['请求失败（HTTP {0}）', 'Request failed (HTTP {0})', '請求失敗（HTTP {0}）', 'リクエスト失敗（HTTP {0}）', '요청 실패 (HTTP {0})'],
    ['服务商返回：', 'Provider response: ', '服務商回應：', 'プロバイダーの応答：', '제공업체 응답: '],
    ['已取消', 'Cancelled', '已取消', 'キャンセル済み', '취소됨'],
    ['生成请求超时，请稍后重试。', 'Generation timed out. Please retry.', '生成請求逾時，請稍後重試。', '生成リクエストがタイムアウトしました。後で再試行してください。', '생성 요청 시간이 초과되었습니다. 나중에 다시 시도하세요.'],
    ['无法连接到服务商：网络不通，或该地址不允许浏览器跨域访问（CORS）。\n可在「生成设置」勾选「通过本站 /api/proxy 转发」后重试，或换一个允许 CORS 的中转地址。', 'Cannot reach the provider: the network is down, or the address blocks browser cross-origin requests (CORS).\nTick “Forward through /api/proxy” in Generation settings and retry, or use a relay that allows CORS.', '無法連線到服務商：網路不通，或該位址不允許瀏覽器跨域存取（CORS）。\n可在「生成設定」勾選「透過本站 /api/proxy 轉發」後重試，或換一個允許 CORS 的中轉位址。', 'プロバイダーに接続できません。ネットワーク不通、またはブラウザのクロスオリジンアクセス（CORS）が許可されていません。\n「生成設定」で「/api/proxy 経由で転送」をオンにして再試行するか、CORS を許可する中継を使ってください。', '제공업체에 연결할 수 없습니다. 네트워크가 끊겼거나 브라우저 교차 출처 요청(CORS)이 허용되지 않습니다.\n"생성 설정"에서 "/api/proxy로 전달"을 켜고 다시 시도하거나 CORS를 허용하는 중계를 사용하세요.'],
    ['服务商没有返回图片数据', 'The provider returned no image data', '服務商沒有回傳圖片資料', 'プロバイダーが画像データを返しませんでした', '제공업체가 이미지 데이터를 반환하지 않았습니다'],
    ['模型没有返回图片（{0}）', 'The model returned no image ({0})', '模型沒有回傳圖片（{0}）', 'モデルが画像を返しませんでした（{0}）', '모델이 이미지를 반환하지 않았습니다 ({0})'],
    ['模型没有返回图片', 'The model returned no image', '模型沒有回傳圖片', 'モデルが画像を返しませんでした', '모델이 이미지를 반환하지 않았습니다'],
    ['模型回复：', 'Model reply: ', '模型回覆：', 'モデルの返信：', '모델 응답: '],
    ['该模型没有接收参考图，结果只按文字生成，人物与服装可能对不齐。', 'This model did not accept the reference images, so the result is text-only and the person/outfit may not match.', '該模型沒有接收參考圖，結果只按文字生成，人物與服裝可能對不齊。', 'このモデルは参照画像を受け取らなかったため、テキストのみで生成されました。人物と服裝が合わない場合があります。', '이 모델은 참조 이미지를 받지 않아 텍스트만으로 생성되었습니다. 인물과 의상이 맞지 않을 수 있습니다.'],
    ['已自动改用另一种图片字段名重试成功。', 'Retried successfully with another image field name.', '已自動改用另一種圖片欄位名重試成功。', '別の画像フィールド名で再試行し、成功しました。', '다른 이미지 필드 이름으로 재시도하여 성공했습니다.'],
    ['该接口不支持 images/edits，已自动改用 images/generations（JSON 多图）。', 'This endpoint does not support images/edits; images/generations (JSON, multiple images) was used instead.', '該介面不支援 images/edits，已自動改用 images/generations（JSON 多圖）。', 'このエンドポイントは images/edits に対応していないため、images/generations（JSON・複数画像）に切り替えました。', '이 엔드포인트는 images/edits를 지원하지 않아 images/generations (JSON, 다중 이미지)로 전환했습니다.'],
    ['该接口不支持参考图，结果只按文字生成，人物与服装可能对不齐。', 'This endpoint does not support reference images, so the result is text-only and the person/outfit may not match.', '該介面不支援參考圖，結果只按文字生成，人物與服裝可能對不齊。', 'このエンドポイントは参照画像に対応していないため、テキストのみで生成されました。人物と服裝が合わない場合があります。', '이 엔드포인트는 참조 이미지를 지원하지 않아 텍스트만으로 생성되었습니다. 인물과 의상이 맞지 않을 수 있습니다.'],
    ['地址可达、密钥已被接受（方舟不提供模型列表接口，可直接生成测试）', 'Address reachable and key accepted (Ark has no model list endpoint; try generating directly)', '位址可達、金鑰已被接受（方舟不提供模型列表介面，可直接生成測試）', 'アドレスに到達し、キーも受理されました（Ark はモデル一覧 API を提供しません。直接生成をお試しください）', '주소에 연결되고 키가 승인되었습니다 (Ark는 모델 목록 API를 제공하지 않습니다. 바로 생성해 보세요)'],
    ['地址可达（该中转没有提供模型列表接口，可直接生成测试）', 'Address reachable (this relay has no model list endpoint; try generating directly)', '位址可達（該中轉沒有提供模型列表介面，可直接生成測試）', 'アドレスに到達しました（この中継はモデル一覧 API を提供しません。直接生成をお試しください）', '주소에 연결되었습니다 (이 중계는 모델 목록 API를 제공하지 않습니다. 바로 생성해 보세요)'],
    ['连接成功：模型 {0} 可用', 'Connected: model {0} is available', '連線成功：模型 {0} 可用', '接続成功：モデル {0} が利用可能です', '연결 성공: 모델 {0} 사용 가능'],
    ['连接成功：共 {0} 个模型', 'Connected: {0} models', '連線成功：共 {0} 個模型', '接続成功：全 {0} モデル', '연결 성공: 총 {0}개 모델'],
    ['连接成功：共 {0} 个模型，包含 {1}', 'Connected: {0} models, including {1}', '連線成功：共 {0} 個模型，包含 {1}', '接続成功：全 {0} モデル（{1} を含む）', '연결 성공: 총 {0}개 모델, {1} 포함'],
    ['连接成功：共 {0} 个模型，但未找到 {1}（中转可能不列出，可直接尝试）', 'Connected: {0} models, but {1} was not listed (the relay may hide it; try generating directly)', '連線成功：共 {0} 個模型，但未找到 {1}（中轉可能不列出，可直接嘗試）', '接続成功：全 {0} モデルですが、{1} は見つかりません（中継が一覧に出さない場合があります。直接お試しください）', '연결 성공: 총 {0}개 모델이지만 {1}을(를) 찾을 수 없습니다 (중계가 목록에 표시하지 않을 수 있습니다. 바로 시도해 보세요)'],
    ['姿势库读取失败（{0}）', 'Could not load the pose library ({0})', '姿勢庫讀取失敗（{0}）', 'ポーズライブラリの読み込みに失敗しました（{0}）', '포즈 라이브러리를 읽지 못했습니다 ({0})'],

    /* dynamic template keys */
    ['「{0}」预处理完成，可以选用', '“{0}” is preprocessed and ready to use', '「{0}」預處理完成，可以選用', '「{0}」の前処理が完了しました。使用できます', '“{0}” 전처리 완료, 사용할 수 있습니다'],
    ['「{0}」预处理失败：{1}', '“{0}” preprocessing failed: {1}', '「{0}」預處理失敗：{1}', '「{0}」の前処理に失敗しました：{1}', '“{0}” 전처리 실패: {1}'],
    ['「{0}」5 个角度的姿势线稿已生成', 'Pose line art for “{0}” is ready in five angles', '「{0}」5 個角度的姿勢線稿已生成', '「{0}」の 5 アングルのポーズ線画を生成しました', '“{0}”의 5개 각도 포즈 선화가 생성되었습니다'],
    ['「{0}」生成失败：{1}', '“{0}” generation failed: {1}', '「{0}」生成失敗：{1}', '「{0}」の生成に失敗しました：{1}', '“{0}” 생성 실패: {1}'],
    ['已清空{0}槽位', 'Cleared the {0} slot', '已清空{0}槽位', '{0}スロットをクリアしました', '{0} 슬롯을 비웠습니다'],
    ['已恢复{0}「{1}」', 'Restored {1} to the {0} slot', '已恢復{0}「{1}」', '{0}スロットに「{1}」を戻しました', '{0} 슬롯에 “{1}”을(를) 복원했습니다'],
    ['已删除自定义姿势「{0}」', 'Deleted custom pose “{0}”', '已刪除自訂姿勢「{0}」', 'カスタムポーズ「{0}」を削除しました', '사용자 포즈 “{0}”을(를) 삭제했습니다'],
    ['已删除「{0}」', 'Deleted “{0}”', '已刪除「{0}」', '「{0}」を削除しました', '“{0}”을(를) 삭제했습니다'],
    ['已选用「{0}」', 'Using “{0}”', '已選用「{0}」', '「{0}」を使用中', '“{0}” 사용 중'],
    ['放大浏览 · {0}', 'Zoom · {0}', '放大瀏覽 · {0}', '拡大表示 · {0}', '크게 보기 · {0}'],
    ['放大浏览 {0}', 'Zoom {0}', '放大瀏覽 {0}', '拡大表示 {0}', '크게 보기 {0}'],
    ['删除试穿记录 {0}', 'Delete try-on record {0}', '刪除試穿紀錄 {0}', '試着履歴 {0} を削除', '피팅 기록 {0} 삭제'],
    ['清空{0}槽位，当前{1}', 'Clear the {0} slot (current: {1})', '清空{0}槽位，目前{1}', '{0}スロットをクリア（現在：{1}）', '{0} 슬롯 비우기 (현재: {1})'],
    ['选择{0}，当前{1}', 'Choose {0} (current: {1})', '選擇{0}，目前{1}', '{0}を選択（現在：{1}）', '{0} 선택 (현재: {1})'],
    ['选择姿势，当前{0}', 'Choose pose (current: {0})', '選擇姿勢，目前{0}', 'ポーズを選択（現在：{0}）', '포즈 선택 (현재: {0})'],
    ['{0} 次', '{0} runs', '{0} 次', '{0} 回', '{0}회'],
    ['参考图读取失败：{0}', 'Could not read a reference image: {0}', '參考圖讀取失敗：{0}', '参照画像を読み込めません：{0}', '참조 이미지를 읽을 수 없습니다: {0}'],
    ['被服务商的安全审核拦下了，原因是{0}。{1}', 'Blocked by the provider safety review, reason: {0}. {1}', '被服務商的安全審核攔下了，原因是{0}。{1}', 'プロバイダーの安全審査でブロックされました。理由：{0}。{1}', '제공업체 안전 심사에서 차단되었습니다. 이유: {0}. {1}'],
    ['{0}\n服务商返回：{1}', '{0}\nProvider response: {1}', '{0}\n服務商回應：{1}', '{0}\nプロバイダーの応答：{1}', '{0}\n제공업체 응답: {1}']
  ]);

  add([
    ['{0}单品', '{0} items', '{0}單品', '{0} アイテム', '{0} 아이템'],
    ['AI 真人试穿', 'AI realistic try-on', 'AI 真人試穿', 'AI リアル試着', 'AI 실사 피팅'],
    ['已加入试穿队列', 'Added to the try-on queue', '已加入試穿佇列', '試着キューに追加しました', '피팅 대기열에 추가되었습니다'],
    ['试穿生成完成', 'Try-on complete', '試穿生成完成', '試着の生成が完了しました', '피팅 생성 완료'],
    ['试穿生成失败：{0}', 'Try-on failed: {0}', '試穿生成失敗：{0}', '試着の生成に失敗しました：{0}', '피팅 생성 실패: {0}'],
    ['添加单品 · {0}', 'Add item · {0}', '新增單品 · {0}', 'アイテム追加 · {0}', '아이템 추가 · {0}'],
    ['角度', 'angle', '角度', 'アングル', '각도'],
    ['补充要求：', 'Additional notes: ', '補充要求：', '追加要望：', '추가 요청: '],
    ['images/edits（multipart）', 'images/edits (multipart)', 'images/edits（multipart）', 'images/edits（multipart）', 'images/edits (multipart)'],
    ['生成失败：{0}', 'Generation failed: {0}', '生成失敗：{0}', '生成失敗：{0}', '생성 실패: {0}']
  ]);

  add([
    ['读取', 'Load', '讀取', '読み込み', '불러오기'],
    ['读取中…', 'Loading…', '讀取中…', '読み込み中…', '불러오는 중…'],
    ['已读取 {0} 个模型，可在模型框中下拉选择', 'Loaded {0} models; pick one from the model dropdown or type a name', '已讀取 {0} 個模型，可在模型框中下拉選擇', '{0} 個のモデルを読み込みました。モデル欄の候補から選択するか、直接入力できます', '{0}개 모델을 불러왔습니다. 모델 입력란의 목록에서 선택하거나 직접 입력하세요'],
    ['读取模型失败：{0}', 'Could not load models: {0}', '讀取模型失敗：{0}', 'モデルの読み込みに失敗しました：{0}', '모델을 불러오지 못했습니다: {0}'],
    ['没有读取到模型', 'No models returned', '沒有讀取到模型', 'モデルが返されませんでした', '모델을 불러오지 못했습니다'],
    ['该中转没有提供 models 列表接口，可直接填写模型名。', 'This relay does not expose a models endpoint; type the model name manually.', '該中轉沒有提供 models 列表介面，可直接填寫模型名。', 'この中継は models API を提供していません。モデル名を直接入力してください。', '이 중계는 models 목록 API를 제공하지 않습니다. 모델 이름을 직접 입력하세요.'],
    ['从 models API 读取模型列表', 'Load the model list from the models API', '從 models API 讀取模型列表', 'models API からモデル一覧を読み込む', 'models API에서 모델 목록 불러오기']
  ]);

  /* dynamic text patterns: [regex, zh template] (groups are translated before interpolation when useful) */
  const PATTERNS = [
    [/^「(.+)」预处理完成，可以选用$/, '「{0}」预处理完成，可以选用'],
    [/^「(.+)」预处理失败：([\s\S]+)$/, '「{0}」预处理失败：{1}'],
    [/^「(.+)」5 个角度的姿势线稿已生成$/, '「{0}」5 个角度的姿势线稿已生成'],
    [/^「(.+)」生成失败：([\s\S]+)$/, '「{0}」生成失败：{1}'],
    [/^已清空(.+)槽位$/, '已清空{0}槽位'],
    [/^已恢复(.+)「(.+)」$/, '已恢复{0}「{1}」'],
    [/^已删除自定义姿势「(.+)」$/, '已删除自定义姿势「{0}」'],
    [/^已删除「(.+)」$/, '已删除「{0}」'],
    [/^已选用「(.+)」$/, '已选用「{0}」'],
    [/^放大浏览 · (.+)$/, '放大浏览 · {0}'],
    [/^放大浏览 (.+)$/, '放大浏览 {0}'],
    [/^删除试穿记录 (.+)$/, '删除试穿记录 {0}'],
    [/^清空(.+)槽位，当前(.+)$/, '清空{0}槽位，当前{1}'],
    [/^选择(.+)，当前(.+)$/, '选择{0}，当前{1}'],
    [/^选择姿势，当前(.+)$/, '选择姿势，当前{0}'],
    [/^(\d+) 次$/, '{0} 次'],
    [/^当前姿势：(.+)$/, '当前姿势：{0}'],
    [/^添加单品 · (.+)$/, '添加单品 · {0}'],
    [/^(.+)单品$/, '{0}单品'],
    [/^试穿生成失败：([\s\S]+)$/, '试穿生成失败：{0}'],
    [/^生成失败：([\s\S]+)$/, '生成失败：{0}'],
    [/^上次预处理未完成，请重试$/, '上次预处理未完成，请重试'],
    [/^使用 (.+) 官方地址，不可修改；需要中转请选择「自定义中转」。$/, '使用 {0} 官方地址，不可修改；需要中转请选择「自定义中转」。'],
    [/^备份已导出（(.+)）$/, '备份已导出（{0}）'],
    [/^导出失败：([\s\S]+)$/, '导出失败：{1}'],
    [/^导入失败：([\s\S]+)$/, '导入失败：{1}'],
    [/^清除失败：([\s\S]+)$/, '清除失败：{1}'],
    [/^参考图读取失败：([\s\S]+)$/, '参考图读取失败：{1}'],
    [/^请求失败（HTTP (\d+)）$/, '请求失败（HTTP {0}）']
  ];

  let lang = 'zh-Hans';
  const isLang = l => LANGS.some(x => x[0] === l);
  const locale = () => lang === 'zh-Hans' ? 'zh-CN' : lang === 'zh-Hant' ? 'zh-TW' : lang;

  function detect() {
    try {
      const saved = localStorage.getItem(STORE);
      if (saved && isLang(saved)) return saved;
    } catch (e) {}
    const tags = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
    for (const tag of tags) {
      const l = String(tag).toLowerCase();
      if (l.startsWith('zh')) {
        return /(hant|tw|hk|mo)/.test(l) || l === 'zh-hant' ? 'zh-Hant' : 'zh-Hans';
      }
      if (l.startsWith('ja')) return 'ja';
      if (l.startsWith('ko')) return 'ko';
      if (l.startsWith('en')) return 'en';
    }
    return 'en';
  }

  function t(str, ...args) {
    let out = lang === 'zh-Hans' ? str : (DICT[lang] && DICT[lang][str]) || str;
    if (args.length) out = out.replace(/\{(\d+)\}/g, (m, i) => (args[+i] !== undefined ? args[+i] : ''));
    return out;
  }

  function translateText(value) {
    const s = String(value == null ? '' : value);
    const core = s.trim();
    if (!core) return s;
    const lead = s.slice(0, s.indexOf(core));
    const trail = s.slice(s.indexOf(core) + core.length);
    let out = lang === 'zh-Hans' ? core : (DICT[lang] && DICT[lang][core]) || '';
    if (!out) {
      for (const [re, key] of PATTERNS) {
        const m = core.match(re);
        if (!m) continue;
        out = t(key, ...m.slice(1).map(g => translateText(g)));
        break;
      }
    }
    if (!out) out = core;
    return lead + out + trail;
  }

  const srcText = new WeakMap();
  const srcAttr = new WeakMap();
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'PRE', 'CODE']);
  const ATTRS = ['placeholder', 'title', 'aria-label'];

  function localizeTextNode(node) {
    const parent = node.parentElement;
    if (!parent || SKIP_TAGS.has(parent.tagName) || parent.closest('[data-i18n-skip]')) return;
    let rec = srcText.get(node);
    const cur = node.nodeValue;
    if (!rec || cur !== rec.out) rec = { src: cur };
    const out = translateText(rec.src);
    rec.out = out;
    srcText.set(node, rec);
    if (cur !== out) node.nodeValue = out;
  }

  function localizeAttr(el, attr) {
    let map = srcAttr.get(el);
    if (!map) { map = {}; srcAttr.set(el, map); }
    let rec = map[attr];
    const cur = el.getAttribute(attr);
    if (!rec || cur !== rec.out) rec = { src: cur };
    const out = translateText(rec.src);
    rec.out = out;
    map[attr] = rec;
    if (cur !== out) el.setAttribute(attr, out);
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { localizeTextNode(root); return; }
    if (root.nodeType !== 1) return;
    if (root.hasAttribute('data-i18n-skip')) return;
    for (const a of ATTRS) if (root.hasAttribute(a)) localizeAttr(root, a);
    if (SKIP_TAGS.has(root.tagName)) return;
    for (let c = root.firstChild; c; c = c.nextSibling) walk(c);
  }

  function applyChrome() {
    document.documentElement.lang = lang === 'zh-Hans' ? 'zh-CN' : lang === 'zh-Hant' ? 'zh-TW' : lang;
    const title = document.querySelector('title');
    if (title) title.textContent = t('女装模拟器');
  }

  let raf = 0;
  const pending = new Set();
  function flush() {
    raf = 0;
    for (const n of pending) walk(n);
    pending.clear();
  }
  function queue(n) {
    pending.add(n);
    if (!raf) raf = requestAnimationFrame(flush);
  }

  const mo = new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'childList') for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) queue(n);
      else if (m.type === 'characterData') { if (m.target.parentElement) queue(m.target.parentElement); }
      else if (m.type === 'attributes') queue(m.target);
    }
  });

  function set(l) {
    if (!isLang(l)) return;
    lang = l;
    try { localStorage.setItem(STORE, l); } catch (e) {}
    applyChrome();
    walk(document.documentElement);
    document.dispatchEvent(new CustomEvent('i18nchange', { detail: { lang } }));
  }

  lang = detect();
  applyChrome();
  walk(document.documentElement);
  mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  const nativeConfirm = window.confirm.bind(window);
  window.confirm = msg => nativeConfirm(translateText(msg));

  window.I18N = {
    get lang() { return lang; },
    get locale() { return locale(); },
    LANGS,
    t,
    set,
    translateText,
    refresh() { walk(document.documentElement); }
  };
})();
