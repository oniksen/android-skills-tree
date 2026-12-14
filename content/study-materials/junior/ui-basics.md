# UI в Android: View и Jetpack Compose

**Уровень:** Junior  
**Категория:** UI Basics  
**Язык:** Kotlin  
**Кратко:** Классические View, адаптивная разметка, Material 3 и первые шаги в Jetpack Compose.

## 1. TextView {#textview}

`TextView` — базовый компонент классической системы представлений Android для вывода текста на экран. Даже поля ввода, кнопки и чекбоксы в Android View System наследуются от `TextView`, поэтому понимание его атрибутов и поведений задаёт фундамент для работы с любыми текстовыми элементами интерфейса.

При проектировании экрана важно заранее решить, сколько строк может занять текст, как он должен вести себя при переполнении и нужно ли пользователю взаимодействовать со строками или ссылками внутри него. Непродуманный текстовый блок ломает вёрстку на узких экранах, обрезает важные данные или делает интерфейс неудобным при увеличении шрифта.

### Основные XML-атрибуты {#textview-osnovnye-xml-atributy}

Базовый набор атрибутов определяет сам текст, размеры контейнера и внутренние отступы. Для статических надписей используйте строковые ресурсы из `res/values/strings.xml`, а для размеров и отступов — значения в `dp` и `sp` или ресурсы из `res/values/dimens.xml`.

```xml
<TextView
    android:id="@+id/titleTextView"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:paddingHorizontal="16dp"
    android:paddingVertical="12dp"
    android:text="@string/profile_title" />
```

Атрибуты `layout_width` и `layout_height` задают, как `TextView` договаривается с родительским контейнером о своих границах, а `android:padding` (и его направленные варианты) создаёт воздух между рамкой элемента и текстом внутри. Идентификатор `android:id` позволяет обращаться к элементу из кода через сгенерированный класс View Binding.

### Размер и цвет текста {#textview-razmer-i-cvet-teksta}

Размер шрифта задаётся через `android:textSize` в масштабируемых единицах `sp`, чтобы текст корректно подстраивался под пользовательские настройки размера шрифта в системе. Цвет текста указывается через `android:textColor` со ссылкой на цветовые ресурсы или атрибуты текущей темы.

```xml
<TextView
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:text="@string/subtitle_hint"
    android:textColor="?attr/colorOnSurfaceVariant"
    android:textSize="14sp" />
```

При работе с темами Material 3 предпочтительнее использовать атрибуты темы (`?attr/colorOnSurface`, `?attr/colorOnSurfaceVariant`), а не жёстко зашитые hex-коды. Тогда текст автоматически адаптируется под светлую и тёмную темы без дублирования разметки.

### Typeface и textStyle {#textview-typeface-i-textstyle}

Начертание и гарнитура управляют визуальным акцентом текста. Атрибут `android:textStyle` принимает значения `normal`, `bold`, `italic` или их комбинацию через `|`, а `android:fontFamily` задаёт семейство шрифтов — системное или подключаемое из `res/font`.

```xml
<TextView
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:fontFamily="@font/inter_variable"
    android:text="@string/card_heading"
    android:textStyle="bold" />
```

Для сложных типографических систем надёжнее выносить сочетания шрифта, размера и межстрочного интервала в стили или типографическую шкалу темы, а не настраивать каждый `TextView` по отдельности в десятках макетов.

### Многострочный текст {#textview-mnogostrochnyy-tekst}

По умолчанию `TextView` переносит строки по границам слов, если ширина ограничена и высота позволяет (`wrap_content` или фиксированное значение). Если в тексте встречаются длинные токены без пробелов (например, ссылки или коды), перенос может происходить грубо или приводить к визуальному переполнению.

При работе с динамическим контентом (имена, адреса, описания товаров) проверяйте отображение коротких, средних и очень длинных строк. Многострочный блок должен расти естественно или иметь явные ограничения, чтобы не перекрывать соседние элементы интерфейса.

### maxLines и ellipsize {#textview-maxlines-i-ellipsize}

Когда карточка списка или превью должны оставаться компактными, ограничивайте число строк через `android:maxLines` и задавайте поведение при усечении через `android:ellipsize` (`end`, `start`, `middle` или `marquee`).

```xml
<TextView
    android:id="@+id/descriptionTextView"
    android:layout_width="0dp"
    android:layout_height="wrap_content"
    android:ellipsize="end"
    android:maxLines="2"
    android:text="@string/item_description" />
```

> [!WARNING]
> При использовании `android:ellipsize="marquee"` бегущая строка работает только у сфокусированного элемента и при `android:singleLine="true"` или `android:maxLines="1"` с включённым `android:selected="true"`. Для списков и карточек в большинстве случаев безопаснее и предсказуемее `maxLines` в сочетании с `ellipsize="end"`.

### AutoSize TextView {#textview-autosize-textview}

Автоматическое масштабирование текста (`autoSizeTextType`) позволяет `TextView` уменьшать или увеличивать размер шрифта в заданном диапазоне так, чтобы текст помещался в отведённые границы. Это полезно для бейджей, счётчиков и заголовков в жёстких рамках, где обрезка многоточием нежелательна.

```xml
<TextView
    android:layout_width="120dp"
    android:layout_height="48dp"
    android:autoSizeMaxTextSize="18sp"
    android:autoSizeMinTextSize="11sp"
    android:autoSizeStepGranularity="1sp"
    android:autoSizeTextType="uniform"
    android:gravity="center"
    android:text="@string/promo_badge" />
```

Не смешивайте `autoSizeTextType` с `wrap_content` по обоим измерениям и не злоупотребляйте им в длинных списках: пересчёт размера шрифта на каждый элемент добавляет лишнюю работу на этапе измерения и layout.

### Выделение и обработка ссылок {#textview-vydelenie-i-obrabotka-ssylok}

Для кликабельных ссылок внутри текста можно использовать `android:autoLink` (автоматическое распознавание URL, email, телефонов) либо `SpannableString` / `ClickableSpan` в Kotlin, если нужно обработать клик по конкретному фрагменту внутри приложения.

```kotlin
val fullText = getString(R.string.terms_agreement)
val spannable = SpannableString(fullText)
val clickableSpan = object : ClickableSpan() {
    override fun onClick(widget: View) {
        openTermsScreen()
    }
}
val start = fullText.indexOf("условиями")
if (start >= 0) {
    spannable.setSpan(clickableSpan, start, start + "условиями".length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
}
binding.agreementTextView.text = spannable
binding.agreementTextView.movementMethod = LinkMovementMethod.getInstance()
```

Обязательно назначайте `LinkMovementMethod.getInstance()` для `ClickableSpan` и проверяйте доступность ссылок для навигации с клавиатуры и средств экранного доступа.

| Подход | Когда применять | Плюсы и ограничения |
| :--- | :--- | :--- |
| `maxLines` + `ellipsize` | Карточки списков, ленты, превью | Сохраняет предсказуемую высоту строки, часть текста может скрыться |
| `autoSizeTextType` | Бейджи, кнопки с фиксированным размером | Подгоняет шрифт под рамку, не стоит использовать с `wrap_content` |
| `ClickableSpan` | Частичный клик по фрагменту фразы | Гибкая логика в Kotlin, требует `LinkMovementMethod` |
| `android:autoLink` | Простой текст с явными ссылками/почтой | Быстро настраивается в XML, меньше контроля над обработкой |

:::cards

* **Единицы `sp` для текста**
  * Используйте `sp` для `textSize`, чтобы учитывать системный масштаб шрифта пользователя.
  * Проверяйте экраны при увеличенном шрифте, чтобы строки не обрезались.
* **Тематические атрибуты вместо констант**
  * Атрибуты вроде `?attr/colorOnSurface` упрощают поддержку светлой и тёмной тем.
  * Избегайте жёстко заданных цветов текста без контрастной проверки.
* **Контроль переполнения**
  * Задавайте `maxLines` и `ellipsize` там, где высота контейнера ограничена.
  * Тестируйте длинные строки на русском и других языках.
:::

### Практика

1. Создайте разметку экрана профиля с заголовком, подзаголовком и описанием, используя строковые ресурсы и `dp`/`sp`.
2. Настройте описание карточки так, чтобы оно выводило максимум 3 строки и обрезалось многоточием в конце.
3. Добавьте бейдж статуса с автоматическим подбором размера шрифта от `11sp` до `16sp` в фиксированном контейнере.
4. Реализуйте кликабельный фрагмент текста через `ClickableSpan` и `LinkMovementMethod` для перехода на экран правил.
5. Проверьте отображение текстовых блоков в тёмной теме и при увеличенном системном масштабе шрифта.

### Самопроверка

* \[ \] Я понимаю разницу между `layout_width`/`layout_height` и `padding` у `TextView`.
* \[ \] Я задаю размер шрифта в `sp`, а не в `dp` или `px`.
* \[ \] Я использую атрибуты темы вместо жёстко зашитых цветов там, где это уместно.
* \[ \] Я умею настраивать шрифт и начертание через `fontFamily` и `textStyle`.
* \[ \] Я знаю, как ограничить количество строк через `maxLines` и добавить многоточие через `ellipsize`.
* \[ \] Я понимаю назначение и ограничения `autoSizeTextType`.
* \[ \] Я могу сделать отдельный фрагмент текста кликабельным через `ClickableSpan`.
* \[ \] Я проверяю длинные строки на переполнение и читаемость.

#### Мини-шпаргалка

* **Когда нужно задать размер текста** — `android:textSize="16sp"`
* **Когда нужно ограничить строки** — `android:maxLines="2"`
* **Когда нужно обрезать конец строки** — `android:ellipsize="end"`
* **Когда нужен автоподбор шрифта** — `android:autoSizeTextType="uniform"`
* **Когда нужна кликабельная ссылка в тексте** — `textView.movementMethod = LinkMovementMethod.getInstance()`

> **Запомнить:** Грамотная работа с `TextView` строится на единицах `sp`, контроле длины строк и использовании ресурсов темы вместо жёстких констант.

## 2. Button {#button}

Кнопки переводят пользовательское намерение в действие: отправку формы, сохранение изменений, открытие экрана или подтверждение диалога. В Android доступны как базовые кнопки, так и компоненты Material Design с готовыми состояниями, скруглениями и эффектом ripple.

При работе с кнопками важно учитывать не только внешний вид, но и состояние активности (`enabled`), защиту от случайных двойных кликов и единый стиль в рамках всего приложения.

### Button {#button-klassicheskiy}

`Button` — стандартный интерактивный элемент управления, наследующий от `TextView` и добавляющий поведение кнопки (включая фокус и реакцию на нажатие). В XML задаётся текст, размеры и при необходимости иконки или стили.

```xml
<Button
    android:id="@+id/submitButton"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:text="@string/action_save" />
```

Даже при использовании `wrap_content` по высоте следите, чтобы итоговая область нажатия была комфортной для пальца и не прижималась вплотную к другим интерактивным элементам.

### ImageButton {#button-imagebutton}

`ImageButton` отображает изображение вместо текста (наследуется от `ImageView`, а не от `TextView`). Его применяют для компактных действий с иконкой, например кнопки закрытия, поиска или воспроизведения.

```xml
<ImageButton
    android:id="@+id/closeButton"
    android:layout_width="48dp"
    android:layout_height="48dp"
    android:background="?attr/selectableItemBackgroundBorderless"
    android:contentDescription="@string/cd_close_dialog"
    android:src="@drawable/ic_close_24" />
```

Для `ImageButton` критически важен `android:contentDescription`, поскольку экранные читалки не могут озвучить иконку по её визуальному виду без текстового описания.

### MaterialButton {#button-materialbutton}

`MaterialButton` — компонент библиотеки Material Components / Material 3 с расширенной поддержкой тем, скруглений, обводки, иконок (`app:icon`, `app:iconGravity`) и состояний. В современных проектах на View System он заменяет базовый `Button` для стандартных кнопок интерфейса.

```xml
<com.google.android.material.button.MaterialButton
    android:id="@+id/confirmButton"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:text="@string/action_confirm"
    app:cornerRadius="12dp"
    app:icon="@drawable/ic_check_24"
    app:iconGravity="textStart" />
```

Через стили Material доступны заполненные кнопки, кнопки с контуром (`OutlinedButton`) и текстовые кнопки (`TextButton`), что позволяет выстраивать визуальную иерархию действий без дублирования верстки.

### setOnClickListener {#button-setonclicklistener}

Обработчик нажатия вешается через `setOnClickListener` на ссылку из View Binding. Внутри коллбэка вызывается метод контроллера/ViewModel или запускается действие UI.

```kotlin
binding.confirmButton.setOnClickListener {
    viewModel.onConfirmClicked()
}
```

Не помещайте в `setOnClickListener` тяжёлую синхронную работу или прямые сетевые вызовы: обработчик должен быть быстрым и делегировать логику слою состояния или асинхронным задачам.

### Enabled и disabled state {#button-enabled-i-disabled-state}

Свойство `isEnabled` (в XML — `android:enabled`) определяет, доступна ли кнопка для взаимодействия. Когда `isEnabled = false`, элемент перестаёт реагировать на касания и переходит в неактивное состояние.

```kotlin
fun updateSubmitState(isFormValid: Boolean, isLoading: Boolean) {
    binding.confirmButton.isEnabled = isFormValid && !isLoading
}
```

> [!CAUTION]
> Не пытайтесь «отключать» кнопку только изменением прозрачности (`alpha = 0.4f`) без установки `isEnabled = false`: визуально кнопка будет выглядеть неактивной, но пользователь всё равно сможет нажать её и вызвать действие.

### Обработка повторных нажатий {#button-obrabotka-povtornyh-nazhatiy}

Быстрые повторные нажатия на кнопку оплаты, отправки формы или навигации способны создать дублирующий запрос или открыть один и тот же экран дважды. Защиту можно реализовать через блокировку кнопки на время выполнения операции или через проверку временного интервала между кликами.

```kotlin
fun View.setDebouncedClickListener(
    intervalMs: Long = 500L,
    onSafeClick: (View) -> Unit
) {
    var lastClickTime = 0L
    setOnClickListener { view ->
        val now = SystemClock.elapsedRealtime()
        if (now - lastClickTime >= intervalMs) {
            lastClickTime = now
            onSafeClick(view)
        }
    }
}
```

Для критичных операций (например, списания средств или создания заказа) дополнительная защита на уровне состояния UI и бизнес-логики обязательна: одного таймера в View недостаточно, если запрос уже ушёл.

### Стилизация кнопок средствами темы {#button-stilizaciya-knopok-sredstvami-temy}

Единый внешний вид кнопок удобнее поддерживать через стили и атрибуты темы, а не задавая одинаковые отступы, радиусы и цвета в каждом макете. Стили позволяют менять оформление сразу во всех экранах приложения.

```xml
<style name="Widget.App.PrimaryButton" parent="Widget.Material3.Button">
    <item name="android:minHeight">48dp</item>
    <item name="cornerRadius">10dp</item>
</style>
```

Применяйте стиль через `style="@style/Widget.App.PrimaryButton"` или переопределяйте базовые атрибуты в теме приложения.

| Компонент | Основное назначение | Особенности |
| :--- | :--- | :--- |
| `Button` | Базовая текстовая кнопка View System | Простой вариант, уступает `MaterialButton` в гибкости |
| `ImageButton` | Действие только с иконкой | Наследует `ImageView`, обязателен `contentDescription` |
| `MaterialButton` | Современная кнопка Material / M3 | Поддержка иконок, радиусов, вариантов стиля и тем |

:::cards

* **Чёткая иерархия действий**
  * Выделяйте главное действие заполненной кнопкой, а второстепенные — контурными или текстовыми.
  * Избегайте нескольких равнозначных ярких кнопок рядом.
* **Синхронизация с состоянием**
  * Управляйте `isEnabled` исходя из валидности данных и статуса загрузки.
  * Возвращайте активность кнопки после завершения или ошибки операции.
* **Защита от двойных кликов**
  * Предотвращайте случайные повторные отправки при навигации и действиях с побочными эффектами.
  * Следите за тем, чтобы кнопка не зависала в отключённом состоянии.
:::

### Практика

1. Создайте экран с основной кнопкой подтверждения (`MaterialButton`) и кнопкой отмены (`OutlinedButton`).
2. Добавьте `ImageButton` в верхнюю панель с корректным `contentDescription` и размерностью не меньше `48dp`.
3. Свяжите `isEnabled` кнопки отправки с состоянием заполненности полей ввода.
4. Напишите расширение для безопасного клика с защитой от частых повторных нажатий.
5. Вынесите общий стиль кнопки в `res/values/styles.xml` и примените его в двух разных экранах.

### Самопроверка

* \[ \] Я понимаю разницу между `Button`, `ImageButton` и `MaterialButton`.
* \[ \] Я знаю, почему для `ImageButton` обязателен `contentDescription`.
* \[ \] Я подключаю обработчики через `setOnClickListener` без тяжёлой логики внутри.
* \[ \] Я управляю доступностью кнопки через `isEnabled`, а не только через `alpha`.
* \[ \] Я умею защищать обработчики нажатий от случайных двойных кликов.
* \[ \] Я выношу повторяющееся оформление кнопок в стили.
* \[ \] Я слежу за тем, чтобы кнопка оставалась удобной для нажатия.
* \[ \] Я проверяю поведение кнопки при медленном или ошибочном ответе.

#### Мини-шпаргалка

* **Когда нужно повесить клик** — `button.setOnClickListener { ... }`
* **Когда нужно отключить нажатия** — `button.isEnabled = false`
* **Когда нужна иконка в `MaterialButton`** — `app:icon="@drawable/ic_add_24"`
* **Когда нужен контурный стиль M3** — `style="@style/Widget.Material3.Button.OutlinedButton"`
* **Когда нужна иконка-кнопка** — `<ImageButton android:contentDescription="..."/>`

> **Запомнить:** Кнопка должна не только красиво выглядеть через `MaterialButton` и стили, но и честно отражать доступность действия через `isEnabled` и защищать от повторных нажатий.

## 3. ImageView {#imageview}

`ImageView` отвечает за отображение графики в классической View System: векторных и растровых drawable-ресурсов, аватаров, обложек и изображений из сети. Качество визуального слоя во многом зависит от выбора масштабирования, описания для доступности и грамотной работы с кэшем.

Неправильный выбор `scaleType` искажает пропорции или обрезает важные детали, а загрузка больших картинок из сети без кэширования и контроля размеров приводит к лагам и росту потребления памяти.

### Загрузка изображений из drawable {#imageview-zagruzka-izobrazheniy-iz-drawable}

Локальные ресурсы помещаются в папки `res/drawable` (и плотностные каталоги `res/drawable-*dpi` для растра или векторные XML-файлы). В разметке изображение подключается через атрибуты источника, а в коде — через ресурсы или библиотеку загрузки изображений.

Векторные drawable (`VectorDrawable`) хорошо подходят для иконок и простой графики, так как масштабируются без потери чёткости на разных плотностях экрана.

### src и srcCompat {#imageview-src-i-srccompat}

В современных проектах с `AppCompat` и `Material` для совместимости векторных drawable на разных версиях Android используют `app:srcCompat` (или `android:src` в актуальных сборках, но `app:srcCompat` остаётся привычным и надёжным явным атрибутом совместимости).

```xml
<ImageView
    android:id="@+id/avatarImageView"
    android:layout_width="72dp"
    android:layout_height="72dp"
    app:srcCompat="@drawable/ic_person_24" />
```

Если вы меняете drawable в коде, используйте `setImageResource(R.drawable.ic_check_24)` или `ContextCompat.getDrawable(context, R.drawable.ic_check_24)` с `setImageDrawable(...)`.

### scaleType {#imageview-scaletype}

Атрибут `android:scaleType` определяет, как исходное изображение масштабируется и позиционируется внутри прямоугольника `ImageView`. Разные значения подходят для разных сценариев: от сохранения пропорций с вписыванием внутрь до заполнения всей рамки или точного выравнивания по краю.

### centerCrop и fitCenter {#imageview-centercrop-i-fitcenter}

Два самых частых значения `scaleType` ведут себя противоположным образом:

* `fitCenter` масштабирует изображение с сохранением пропорций так, чтобы оно целиком поместилось внутри `ImageView` и центрировалось; по бокам или сверху/снизу могут оставаться пустые полосы.
* `centerCrop` масштабирует изображение с сохранением пропорций так, чтобы оно полностью заполнило `ImageView` по обеим осям; выступающие края обрезаются.

> [!TIP]
> Для фотографий, обложек карточек и аватаров в фиксированных рамках чаще всего используют `centerCrop`, чтобы не было пустых полей. Для иконок, схем и логотипов, которые нельзя обрезать, выбирают `fitCenter` или `centerInside`.

### Изменение изображения программно {#imageview-izmenenie-izobrazheniya-programmno}

Во время работы экрана картинку можно менять по состоянию данных — например, переключать иконку избранного или обновлять превью.

```kotlin
fun bindFavoriteIcon(isFavorite: Boolean) {
    val iconRes = if (isFavorite) {
        R.drawable.ic_bookmark_filled_24
    } else {
        R.drawable.ic_bookmark_border_24
    }
    binding.bookmarkImageView.setImageResource(iconRes)
}
```

При смене ресурса убедитесь, что обновляется и текстовое описание состояния (`contentDescription`), если иконка меняет смысл действия.

### contentDescription {#imageview-contentdescription}

Атрибут `android:contentDescription` задаёт текстовое описание изображения для TalkBack и других сервисов доступности. Если картинка несёт смысловую нагрузку (аватар пользователя, кнопка действия, индикатор статуса), описание должно кратко объяснять её суть.

Если изображение чисто декоративное (например, фоновый узор или разделительная линия), задайте `android:contentDescription="@null"`, чтобы экранный диктор не озвучивал лишний шум.

### Загрузка изображений из сети с помощью Coil {#imageview-zagruzka-izobrazheniy-iz-seti-s-pomoshchyu-coil}

Для сетевых изображений в Android применяют специализированные библиотеки, а не ручное скачивание байтов в потоке UI. Coil написан на Kotlin, опирается на корутины и аккуратно работает с жизненным циклом и размером `ImageView`.

```kotlin
binding.coverImageView.load(item.imageUrl) {
    placeholder(R.drawable.bg_placeholder_rounded)
    error(R.drawable.ic_broken_image_24)
    crossfade(true)
}
```

Coil автоматически учитывает размеры контейнера и отменяет запрос при выходе элемента из области видимости, снижая риск утечек и лишнего трафика.

### Glide (понимание legacy-проектов) {#imageview-glide-ponimanie-legacy-proektov}

Glide — популярная библиотека загрузки и кэширования изображений, которую часто можно встретить в существующих проектах на View System. При чтении или поддержке такого кода вы увидите цепочки вызовов вида `Glide.with(context).load(url).into(imageView)`.

Понимание базового синтаксиса Glide помогает быстро ориентироваться в чужих и унаследованных модулях, даже если в новых экранах используется Coil.

### Placeholder и error-изображения {#imageview-placeholder-i-error-izobrazheniya}

Пока сетевое изображение загружается, `placeholder` удерживает место в разметке и показывает нейтральный фон или заглушку, чтобы экран не «прыгал». Если загрузка завершилась ошибкой (нет сети, битый URL, `404`), `error` отображает понятный fallback-образ.

Подбирайте заглушки сопоставимых размеров и пропорций, чтобы переход к итоговому изображению был плавным.

### Кэширование изображений в памяти и на диске {#imageview-keshirovanie-izobrazheniy-v-pamyati-i-na-diske}

Современные библиотеки используют двухуровневое кэширование:

* **Кэш в памяти** обеспечивает мгновенный повторный показ недавно просмотренных картинок при прокрутке списка без обращения к диску или сети.
* **Кэш на диске** сохраняет скачанные файлы между перезапусками приложения и экономит мобильный трафик пользователя.

```kotlin
binding.avatarImageView.load(user.avatarUrl) {
    memoryCachePolicy(CachePolicy.ENABLED)
    diskCachePolicy(CachePolicy.ENABLED)
}
```

| Параметр / подход | Роль | Когда обращать внимание |
| :--- | :--- | :--- |
| `fitCenter` | Вписывает изображение целиком с сохранением пропорций | Нужен весь кадр без обрезки краёв |
| `centerCrop` | Заполняет рамку целиком, обрезая лишнее | Нужна плотная сетка, карточка или аватар |
| Кэш в памяти | Быстрый доступ при прокрутке | Длинные списки (`RecyclerView`) с повторяющимися URL |
| Кэш на диске | Сохранение между сессиями и офлайн-повтор | Повторные открытия экранов и экономия трафика |

:::cards

* **Корректный `scaleType`**
  * Подбирайте `centerCrop` или `fitCenter` под задачу контейнера.
  * Не допускайте искажения пропорций без причины.
* **Доступность через `contentDescription`**
  * Описывайте значимые картинки и помечайте декоративные через `@null`.
  * Проверяйте озвучку в TalkBack.
* **Надёжная сетевая загрузка**
  * Задавайте `placeholder` и `error` для каждого сетевого изображения.
  * Используйте кэширование в памяти и на диске.
:::

### Практика

1. Добавьте на экран карточку с аватаром, векторной иконкой и сетевым изображением.
2. Сравните визуально `fitCenter` и `centerCrop` на прямоугольном `ImageView` с фотографией.
3. Настройте загрузку изображения через Coil с `placeholder`, `error` и плавным появлением.
4. Задайте осмысленный `contentDescription` для информативного изображения и `@null` для декоративного элемента.
5. Разберите фрагмент кода на Glide в существующем проекте и сопоставьте его этапы с Coil.

### Самопроверка

* \[ \] Я знаю, когда использовать `app:srcCompat` для векторных ресурсов.
* \[ \] Я могу объяснить разницу между `centerCrop` и `fitCenter`.
* \[ \] Я умею менять изображение программно при изменении состояния экрана.
* \[ \] Я задаю `contentDescription` осмысленно или ставлю `@null` для декоративных элементов.
* \[ \] Я настраиваю `placeholder` и `error` при загрузке изображений из сети.
* \[ \] Я понимаю, зачем нужны кэш в памяти и кэш на диске.
* \[ \] Я могу прочитать базовый код загрузки изображения на Coil и на Glide.
* \[ \] Я слежу за тем, чтобы крупные картинки не перегружали интерфейс.

#### Мини-шпаргалка

* **Когда нужен вектор с совместимостью** — `app:srcCompat="@drawable/ic_star_24"`
* **Когда нужно заполнить рамку с обрезкой** — `android:scaleType="centerCrop"`
* **Когда нужно вписать целиком** — `android:scaleType="fitCenter"`
* **Когда картинка декоративна** — `android:contentDescription="@null"`
* **Когда грузим фото по URL (Coil)** — `imageView.load(url) { placeholder(...); error(...) }`

> **Запомнить:** Хороший `ImageView` сочетает правильный `scaleType`, понятный `contentDescription` и загрузку через библиотеку с `placeholder`, `error` и кэшированием.

## 4. EditText {#edittext}

`EditText` позволяет пользователю вводить и редактировать текст в классической View System. Он наследуется от `TextView`, поэтому умеет отображать текст и подсказки, но добавляет курсор, выделение, работу с мягкой клавиатурой (IME) и отслеживание изменений.

Чтобы форма ввода была удобной и надёжной, недостаточно просто разместить поле на экране: нужно подобрать подходящий тип клавиатуры, валидировать ввод, настроить действие кнопки клавиатуры и понятно показывать ошибки.

### EditText и основные атрибуты {#edittext-i-osnovnye-atributy}

Для базовой настройки поля используют `android:hint` (подсказка при пустом значении), `android:maxLines` или `android:lines`, а также отступы и `android:id`. Подсказка не заменяет подпись поля, а дополняет её примером ожидаемого формата.

```xml
<EditText
    android:id="@+id/emailEditText"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:hint="@string/hint_email"
    android:maxLines="1" />
```

Не используйте `android:text` вместо `android:hint` для подсказок: пользователю придётся вручную стирать текст перед вводом.

### inputType {#edittext-inputtype}

Атрибут `android:inputType` сообщает системе и клавиатуре, какой тип данных ожидается (обычный текст, email, пароль, число, телефон, многострочный текст). Это меняет раскладку клавиатуры, автозаполнение и маскирование символов.

```xml
<EditText
    android:id="@+id/passwordEditText"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:hint="@string/hint_password"
    android:inputType="textPassword" />
```

Выбор точного `inputType` снижает количество опечаток: для номера телефона появится цифровая раскладка, а для пароля скроются символы.

### TextWatcher и addTextChangedListener {#edittext-textwatcher-i-addtextchangedlistener}

Чтобы реагировать на каждое изменение текста по мере набора, к `EditText` подключают слушатель через `addTextChangedListener` или удобный KTX-расширение `doAfterTextChanged` / `doOnTextChanged`.

```kotlin
binding.emailEditText.doAfterTextChanged { editable ->
    val currentText = editable?.toString().orEmpty()
    viewModel.onEmailChanged(currentText)
}
```

Избегайте вызова тяжёлых операций или лишних перерисовок без проверки того, действительно ли изменилось нужное состояние.

### Базовая валидация ввода {#edittext-bazovaya-validaciya-voda}

Валидация проверяет, соответствует ли введённое значение правилам формы: не пустое ли поле, укладывается ли длина в допустимые рамки, похож ли адрес на email или совпадают ли пароли. Проверку можно выполнять по мере ввода, при потере фокуса или при нажатии кнопки отправки.

```kotlin
fun validateUsername(raw: String): String? {
    val trimmed = raw.trim()
    return when {
        trimmed.isEmpty() -> "Введите имя пользователя"
        trimmed.length < 3 -> "Минимум 3 символа"
        else -> null
    }
}
```

Старайтесь не показывать резкую ошибку на пустом поле до того, как пользователь начал ввод или попытался отправить форму.

### imeOptions и действия клавиатуры {#edittext-imeoptions-i-deystviya-klaviatury}

Атрибут `android:imeOptions` задаёт действие основной клавиши на экранной клавиатуре — например, переход к следующему полю (`actionNext`) или отправку формы (`actionDone` / `actionSend`). Чтобы перехватить это действие, используют `setOnEditorActionListener`.

```xml
<EditText
    android:id="@+id/cityEditText"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:imeOptions="actionDone"
    android:inputType="textCapWords" />
```

```kotlin
binding.cityEditText.setOnEditorActionListener { _, actionId, _ ->
    if (actionId == EditorInfo.IME_ACTION_DONE) {
        binding.saveButton.performClick()
        true
    } else {
        false
    }
}
```

### TextInputLayout и TextInputEditText {#edittext-textinputlayout-i-textinputedittext}

`TextInputLayout` оборачивает `TextInputEditText` (или `EditText`) и добавляет возможности Material Design: плавающий label, аккуратное отображение текста ошибки под полем, счётчик символов и иконки (например, показ/скрытие пароля).

```xml
<com.google.android.material.textfield.TextInputLayout
    android:id="@+id/passwordInputLayout"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:hint="@string/hint_password"
    app:endIconMode="password_toggle">

    <com.google.android.material.textfield.TextInputEditText
        android:id="@+id/passwordInputEditText"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:inputType="textPassword" />
</com.google.android.material.textfield.TextInputLayout>
```

> [!WARNING]
> При использовании `TextInputLayout` задавайте `android:hint` на самом `TextInputLayout`, а не на внутреннем `TextInputEditText`, чтобы корректно работала анимация плавающей метки и доступность.

### Обработка ошибок ввода {#edittext-obrabotka-oshibok-voda}

Для показа ошибки в `TextInputLayout` задавайте свойство `error` (и сбрасывайте его в `null`, когда ошибка устранена). Сообщение должно быть конкретным и подсказывать, как исправить ввод.

```kotlin
fun showEmailError(message: String?) {
    binding.emailInputLayout.error = message
}
```

В классической View System пользовательский ввод поступает через систему событий Android и `View`: при касании экрана или нажатии клавиш система направляет события ввода в активное представление (например, `EditText` с фокусом), которое обновляет своё внутреннее состояние текста/выделения и уведомляет слушателей вроде `TextWatcher` или обработчиков действий клавиатуры. На практике этот подход применяется в формах входа, регистрации и редактирования профиля, где важно вовремя подсказать пользователю формат поля и заблокировать отправку при некорректных данных.

| Подход / элемент | Назначение | Когда применять |
| :--- | :--- | :--- |
| `EditText` + `inputType` | Базовый ввод текста с нужной клавиатурой | Простые поля или кастомные контейнеры |
| `TextInputLayout` | Обёртка Material для полей ввода | Формы с метками, ошибками, паролями и счётчиками |
| `TextWatcher` | Отслеживание изменений текста на лету | Живая валидация, фильтрация или поиск при вводе |
| `imeOptions` | Настройка клавиши действия на клавиатуре | Переход между полями или отправка формы с клавиатуры |

:::cards

* **Подходящий `inputType`**
  * Подбирайте тип клавиатуры под данные: email, число, пароль, текст.
  * Проверяйте автозаполнение и перенос строк.
* **Понятные сообщения об ошибках**
  * Пишите, что именно не так и как исправить поле.
  * Очищайте `error = null`, когда значение становится корректным.
* **Удобный переход по форме**
  * Настраивайте `imeOptions` для плавного перемещения между полями.
  * Связывайте действие клавиатуры с отправкой формы при необходимости.
:::

### Практика

1. Сверстайте форму регистрации с полями логина, email и пароля на базе `TextInputLayout` и `TextInputEditText`.
2. Настройте `inputType` для каждого поля и включите переключатель видимости пароля.
3. Подключите `doAfterTextChanged` и реализуйте валидацию email и минимальной длины пароля.
4. Настройте `imeOptions="actionNext"` на первом поле и `imeOptions="actionDone"` на последнем с обработкой через `setOnEditorActionListener`.
5. Проверьте поведение поля при появлении и скрытии сообщения об ошибке (`error` и `null`).

### Самопроверка

* \[ \] Я понимаю, как `View` и `EditText` получают пользовательский ввод и передают его в код.
* \[ \] Я подбираю `inputType` под тип вводимых данных.
* \[ \] Я умею отслеживать изменения текста через `addTextChangedListener` или KTX-слушатели.
* \[ \] Я понимаю разницу между `hint` и значением поля, а также правильно задаю `hint` в `TextInputLayout`.
* \[ \] Я настраиваю `imeOptions` и обрабатываю действия клавиатуры.
* \[ \] Я умею показывать и сбрасывать ошибки через `TextInputLayout.error`.
* \[ \] Я не показываю навязчивые ошибки до начала взаимодействия с полем.
* \[ \] Я проверяю форму на реальной или эмулированной клавиатуре.

#### Мини-шпаргалка

* **Когда нужна клавиатура для email** — `android:inputType="textEmailAddress"`
* **Когда нужен слушатель текста** — `editText.doAfterTextChanged { ... }`
* **Когда нужно действие «Готово»** — `android:imeOptions="actionDone"`
* **Когда нужна ошибка в Material-поле** — `textInputLayout.error = "Некорректный формат"`
* **Когда нужно очистить ошибку** — `textInputLayout.error = null`

> **Запомнить:** Удобное поле ввода сочетает точный `inputType`, понятную подсказку в `TextInputLayout`, корректный `imeOptions` и своевременную валидацию с очисткой ошибки.

## 5. LinearLayout {#linearlayout}

`LinearLayout` выстраивает дочерние элементы в одну линию — по вертикали или по горизонтали. Это один из самых простых и наглядных контейнеров в Android View System, который отлично подходит для линейных блоков и пропорционального распределения пространства.

Несмотря на простоту, ошибки в `LinearLayout` встречаются часто: перепутанные `gravity` и `layout_gravity`, неверная ось при использовании `layout_weight` или глубокая вложенность, замедляющая отрисовку сложных экранов.

### orientation {#linearlayout-orientation}

Атрибут `android:orientation` задаёт направление раскладки дочерних элементов: `vertical` (сверху вниз) или `horizontal` (слева направо).

```xml
<LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="@string/section_title" />

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="@string/section_subtitle" />
</LinearLayout>
```

По умолчанию у `LinearLayout` ориентация горизонтальная (`horizontal`), поэтому для вертикального списка элементов указывать `android:orientation="vertical"` нужно явно.

### layout_weight {#linearlayout-layout-weight}

Вес (`android:layout_weight`) распределяет оставшееся свободное пространство родительского `LinearLayout` между дочерними элементами пропорционально их весам. При горизонтальной ориентации обычно ставят `android:layout_width="0dp"` и `android:layout_weight`, а при вертикальной — `android:layout_height="0dp"` и `android:layout_weight`.

```xml
<LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="horizontal">

    <Button
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:text="@string/action_cancel" />

    <Button
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="2"
        android:text="@string/action_apply" />
</LinearLayout>
```

Если оставить `wrap_content` вместо `0dp` по главной оси, расчёт веса может пойти не так, как вы ожидаете, поскольку элемент сначала займёт место под свой контент.

### gravity и layout_gravity {#linearlayout-gravity-i-layout-gravity}

`android:gravity` управляет тем, как выравнивается содержимое *внутри* самого элемента (например, текст внутри `TextView` или дочерние элементы внутри контейнера). `android:layout_gravity` задаёт положение *самого элемента* внутри родительского контейнера по оси, перпендикулярной ориентации `LinearLayout`.

В вертикальном `LinearLayout` работает горизонтальный `layout_gravity` (`start`, `center_horizontal`, `end`), а в горизонтальном — вертикальный (`top`, `center_vertical`, `bottom`).

### Margin и Padding {#linearlayout-margin-i-padding}

Внешний отступ (`android:layout_margin*`) создаёт расстояние *снаружи* границы элемента — между ним и соседними элементами или краем родителя. Внутренний отступ (`android:padding*`) задаёт расстояние *внутри* границы элемента — от его краёв до содержимого.

```xml
<TextView
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginBottom="12dp"
    android:background="?attr/colorSurfaceContainerLow"
    android:padding="16dp"
    android:text="@string/note_body" />
```

Если задать фон (`android:background`), разница между `margin` и `padding` становится сразу заметна: фон рисуется внутри `margin` и включает в себя `padding`.

### Baseline alignment {#linearlayout-baseline-alignment}

Выравнивание по базовой линии (`android:baselineAligned`) особенно полезно в горизонтальном `LinearLayout`, когда рядом стоят элементы с текстом разного размера. По умолчанию `LinearLayout` выравнивает текстовые элементы по базовой линии шрифта, чтобы строки выглядели аккуратно на одной визуальной линии.

Если в горизонтальном `LinearLayout` рядом с текстом стоит крупная картинка или сложный элемент, иногда требуется отключить `android:baselineAligned="false"` и явно задать вертикальное выравнивание.

### Вложенные LinearLayout {#linearlayout-vlozhennye-linearlayout}

Вкладывать один `LinearLayout` в другой удобно для небольших локальных групп — например, строки с заголовком и подзаголовком внутри карточки. Однако когда экраны строятся из множества вложенных горизонтальных и вертикальных `LinearLayout`, иерархия становится глубокой.

### Когда стоит избегать избыточной вложенности {#linearlayout-kogda-stoit-izbegat-izbytochnoy-vlozhennosti}

Избыточная вложенность контейнеров усложняет поддержку разметки и заставляет систему выполнять больше проходов измерения и раскладки. Особенно критично это для элементов списков и сложных экранов.

> [!WARNING]
> При использовании `layout_weight` в `LinearLayout` система может выполнять двойной проход измерения дочерних элементов. В глубоких иерархиях это замедляет верстку и усложняет отладку расположения элементов.

Когда разметка превращается в многоуровневую «лесенку» из вложенных `LinearLayout`, рассмотрите переход на более плоскую структуру в `ConstraintLayout` или упрощение дизайна.

| Параметр | Что делает | Частая ошибка |
| :--- | :--- | :--- |
| `layout_weight` | Делит свободное пространство по весам | Оставлять `wrap_content` вместо `0dp` по главной оси |
| `gravity` | Выравнивает содержимое внутри элемента | Путать с `layout_gravity` для позиции самого элемента |
| `padding` | Отступ внутри границ элемента | Путать с `margin` при наличии фона или рамки |

:::cards

* **Простые линейные группы**
  * Отлично подходит для вертикальных стеков и пар элементов в строку.
  * Требует явного указания `orientation`.
* **Точные пропорции через `weight`**
  * Используйте `0dp` по направлению `orientation` вместе с `layout_weight`.
  * Следите за глубиной вложенности при усложнении макета.
* **Чёткое разделение `margin` и `padding`**
  * `margin` — снаружи границы, `padding` — внутри до контента.
  * Всегда проверяйте визуально с включённым фоном.
:::

### Практика

1. Создайте горизонтальный `LinearLayout` с двумя кнопками в пропорции 1:2 по ширине с помощью `layout_weight` и `0dp`.
2. Сделайте вертикальный `LinearLayout` с тремя текстовыми блоками и разными `layout_marginBottom`.
3. Добавьте фон контейнеру и поэкспериментируйте с `padding` и `layout_margin`, наблюдая за границами.
4. Проверьте работу `gravity` внутри `TextView` и `layout_gravity` у дочернего элемента в `LinearLayout`.
5. Перепишите вложенный макет из 3 уровней `LinearLayout` в более плоскую структуру и сравните читаемость XML.

### Самопроверка

* \[ \] Я всегда явно указываю `android:orientation` у `LinearLayout`.
* \[ \] Я правильно использую `0dp` и `android:layout_weight` для пропорционального деления места.
* \[ \] Я не путаю `gravity` и `layout_gravity`.
* \[ \] Я чётко различаю `margin` (внешний отступ) и `padding` (внутренний отступ).
* \[ \] Я понимаю, зачем нужна базовая линия (`baselineAligned`) в горизонтальных строках.
* \[ \] Я вижу, когда вложенность `LinearLayout` становится избыточной.
* \[ \] Я умею упрощать сложные многослойные макеты.
* \[ \] Я проверяю верстку на разных ширинах экрана.

#### Мини-шпаргалка

* **Когда нужен вертикальный стек** — `android:orientation="vertical"`
* **Когда делим ширину по весу** — `android:layout_width="0dp"` + `android:layout_weight="1"`
* **Когда выравниваем внутри элемента** — `android:gravity="center"`
* **Когда нужен внешний отступ** — `android:layout_margin="16dp"`
* **Когда нужен внутренний отступ** — `android:padding="16dp"`

> **Запомнить:** `LinearLayout` идеален для простых одноосевых блоков и пропорций через `layout_weight`, но при росте сложности стоит следить за глубиной вложенности.

## 6. ConstraintLayout {#constraintlayout}

`ConstraintLayout` позволяет задавать положение и размеры элементов через связи (constraints) относительно родителя или других элементов в том же контейнере. Благодаря этому можно строить сложные адаптивные экраны с плоской иерархией без глубокой вложенности контейнеров.

Понимание связей, смещений (`bias`), направляющих (`Guideline`), цепочек (`Chains`), барьеров (`Barrier`) и размеров `0dp` позволяет гибко размещать элементы на экранах любых размеров и ориентаций.

### Базовые constraints {#constraintlayout-bazovye-constraints}

Каждый элемент в `ConstraintLayout` должен иметь хотя бы одну горизонтальную и одну вертикальную привязку (или заданные размеры), чтобы система понимала, где его разместить. Связи задаются атрибутами вида `app:layout_constraintStart_toStartOf` или `app:layout_constraintTop_toBottomOf`.

```xml
<androidx.constraintlayout.widget.ConstraintLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:padding="16dp">

    <TextView
        android:id="@+id/titleView"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:text="@string/article_title"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent" />
</androidx.constraintlayout.widget.ConstraintLayout>
```

Привязка к `parent` ссылается на границы самого `ConstraintLayout`, а привязка к `@+id/...` — на соответствующую сторону соседнего элемента.

### Привязка сторон и центров {#constraintlayout-privyazka-storon-i-centrov}

Если привязать левый край элемента к левому краю родителя и правый край — к правому краю родителя (при `wrap_content` по ширине), элемент расположится по центру по горизонтали. Аналогично работает пара верхних и нижних связей для вертикального центрирования.

```xml
<ImageView
    android:id="@+id/badgeIcon"
    android:layout_width="40dp"
    android:layout_height="40dp"
    android:contentDescription="@null"
    app:layout_constraintBottom_toBottomOf="parent"
    app:layout_constraintEnd_toEndOf="parent"
    app:layout_constraintStart_toStartOf="parent"
    app:layout_constraintTop_toTopOf="parent" />
```

Такой способ позволяет центрировать элементы без создания промежуточных контейнеров-обёрток.

### Horizontal и vertical bias {#constraintlayout-horizontal-i-vertical-bias}

Когда элемент привязан с обеих сторон (например, к `start` и `end` родителя), по умолчанию он находится ровно посередине (`bias = 0.5`). Атрибуты `app:layout_constraintHorizontal_bias` и `app:layout_constraintVertical_bias` принимают значения от `0.0` до `1.0` и позволяют сдвинуть элемент к нужному краю пропорционально.

### Guidelines {#constraintlayout-guidelines}

`Guideline` — невидимый вспомогательный ориентир внутри `ConstraintLayout`, к которому можно привязывать другие элементы. Он может быть вертикальным или горизонтальным и задаваться в `dp`, в процентах (`layout_constraintGuide_percent`) или от начала/конца.

```xml
<androidx.constraintlayout.widget.Guideline
    android:id="@+id/startGuide"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:orientation="vertical"
    app:layout_constraintGuide_begin="16dp" />
```

`Guideline` помогает выровнять группу элементов по единой линии или доле экрана, не добавляя лишних `View` в дерево отрисовки.

### Chains {#constraintlayout-chains}

Цепочка (`Chain`) образуется, когда два или более элемента связаны друг с другом в двунаправленную связь по горизонтали или вертикали. С помощью `app:layout_constraintHorizontal_chainStyle` на первом элементе цепочки задаётся режим распределения: `spread`, `spread_inside` или `packed`.

Цепочки удобны для равномерного распределения кнопок в строке или компактной группировки элементов без вложенного `LinearLayout`.

### Barriers {#constraintlayout-barriers}

`Barrier` — виртуальная граница, позиция которой вычисляется динамически по самому дальнему элементу из указанного списка (`app:constraint_referenced_ids`) с выбранной стороны (`app:barrierDirection`). Это незаменимый инструмент, когда длина текста или видимость одного поля меняются и нужно, чтобы соседний элемент не перекрывался.

```xml
<androidx.constraintlayout.widget.Barrier
    android:id="@+id/labelEndBarrier"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    app:barrierDirection="end"
    app:constraint_referenced_ids="firstLabel,secondLabel" />
```

Привязывая поле ввода к `labelEndBarrier`, вы гарантируете, что оно всегда сдвинется вправо ровно настолько, насколько широк самый длинный перевод или текст подписи.

### Размеры 0dp (match constraints) {#constraintlayout-razmery-0dp-match-constraints}

В `ConstraintLayout` значение `0dp` для ширины или высоты означает не «ноль пикселей», а `MATCH_CONSTRAINT` — элемент растягивается в соответствии со своими ограничениями (и при необходимости с учётом `app:layout_constraintWidth_min` / `max` или `app:layout_constraintHeight_min` / `max`).

Если поставить `layout_width="match_parent"` внутри `ConstraintLayout`, элемент может игнорировать боковые ограничения или вести себя неочевидно; для адаптации под constraints используют `0dp`.

### Работа с вложенными интерфейсами {#constraintlayout-rabota-s-vlozhennymi-interfeysami}

Плоская иерархия в `ConstraintLayout` часто избавляет от необходимости вкладывать несколько контейнеров друг в друга. Однако если часть экрана логически повторяется, переиспользуется в нескольких местах или представляет собой отдельный блок с собственной логикой, выделение её в отдельный layout (`<include>`) или компонент делает код чище.

В системе представлений Android выбор контейнера зависит от задачи: `LinearLayout` подходит для простых линейных списков и пропорций через вес, `FrameLayout` — для наложения элементов друг на друга (например, контента и индикатора загрузки или бейджа поверх картинки), а `ConstraintLayout` — для сложных адаптивных экранов с гибкими связями без глубокой вложенности. На практике их комбинируют с умом: для наложения слоя поверх экрана используют `FrameLayout`, для короткой пары кнопок — `LinearLayout` или `ConstraintLayout`, а для многоэлементной формы или карточки с динамическими подписями — `ConstraintLayout` с `Barrier` и `Guideline`.

| Контейнер | Основная роль | Когда выбирать |
| :--- | :--- | :--- |
| `ConstraintLayout` | Связи между элементами и родителем | Сложные экраны, адаптивность, плоская иерархия |
| `LinearLayout` | Последовательный ряд или колонка | Простые линейные блоки, пропорции через вес |
| `FrameLayout` | Наложение элементов друг на друга | Слой поверх контента, бейдж, оверлей загрузки |

:::cards

* **`0dp` вместо `match_parent` в связях**
  * Позволяет элементу уважать левые/правые и верхние/нижние constraints.
  * Комбинируется с `minWidth` и `maxWidth` при необходимости.
* **`Barrier` для динамического текста**
  * Подстраивает границу под самый широкий элемент группы.
  * Спасает при длинных переводах локализации.
* **Плоская разметка экранов**
  * Сокращает глубину дерева `View` по сравнению с каскадом `LinearLayout`.
  * Упрощает чтение связей при правильных отступах и ID.
:::

### Практика

1. Сверстайте карточку профиля в `ConstraintLayout` с аватаром слева, заголовком, подзаголовком и иконкой справа без вложенных контейнеров.
2. Добавьте вертикальный `Guideline` с отступом `16dp` и привяжите к нему левый край текстовых блоков.
3. Создайте форму с двумя метками разной длины и привяжите поля ввода к `Barrier` с направлением `end`.
4. Постройте горизонтальную цепочку (`Chain`) из трёх кнопок и проверьте режимы `spread`, `spread_inside` и `packed`.
5. Настройте текстовое поле с шириной `0dp` и ограничениями `layout_constraintWidth_max="280dp"` для широких экранов.

### Самопроверка

* \[ \] Я понимаю назначение `ConstraintLayout`, `LinearLayout` и `FrameLayout` и умею их сравнивать.
* \[ \] Я задаю горизонтальные и вертикальные связи без «висячих» элементов.
* \[ \] Я понимаю, что `0dp` в `ConstraintLayout` означает растяжение по ограничениям, а не нулевой размер.
* \[ \] Я умею использовать `Guideline` для выравнивания элементов.
* \[ \] Я применяю `Barrier`, когда позиция элемента зависит от динамического размера соседних элементов.
* \[ \] Я знаю, как работают `Chains` и `bias`.
* \[ \] Я слежу за тем, чтобы разметка оставалась понятной и не перегруженной связями.
* \[ \] Я проверяю адаптацию связей при повороте экрана и разных размерах окна.

#### Мини-шпаргалка

* **Когда растягиваем по связям** — `android:layout_width="0dp"`
* **Когда нужна направляющая линия** — `<androidx.constraintlayout.widget.Guideline />`
* **Когда граница зависит от ширины элементов** — `<androidx.constraintlayout.widget.Barrier app:barrierDirection="end" />`
* **Когда смещаем по горизонтали** — `app:layout_constraintHorizontal_bias="0.25"`
* **Когда выравниваем по центру родителя** — привязки к обоим краям (`start` и `end`)

> **Запомнить:** Выбирайте контейнер под задачу (`FrameLayout` — слои, `LinearLayout` — простой ряд/колонка, `ConstraintLayout` — сложные связи) и используйте `0dp` с `Barrier`/`Guideline` для гибкой адаптивности.

## 7. View Binding {#view-binding}

View Binding — механизм Jetpack, который автоматически генерирует binding-классы для XML-макетов и даёт типобезопасный доступ к элементам интерфейса с `android:id`. Он избавляет от ручных вызовов `findViewById` и снижает риск ошибок приведения типов или обращения к несуществующим ID.

Особенно важно аккуратно работать с View Binding внутри `Fragment`, где жизненный цикл представления короче жизненного цикла самого фрагмента.

### Включение View Binding в Gradle {#view-binding-vklyuchenie-view-binding-v-gradle}

View Binding включается на уровне модуля в файле `build.gradle.kts` в блоке `android`. После синхронизации Gradle генерация включается для всех макетов модуля (если не отключена для конкретного файла через `tools:viewBindingIgnore="true"`).

```kotlin
android {
    buildFeatures {
        viewBinding = true
    }
}
```

Включайте View Binding только в тех модулях, где действительно используете XML-разметку, чтобы не генерировать лишние классы в чисто Compose-модулях.

### Генерация binding-классов {#view-binding-generaciya-binding-klassov}

Для каждого файла макета (например, `activity_main.xml` или `fragment_profile.xml`) генерируется класс в PascalCase с суффиксом `Binding`: `ActivityMainBinding`, `FragmentProfileBinding`. Каждое поле соответствует `View` с указанным `android:id`, а корневой элемент доступен через свойство `root`.

```kotlin
val binding = ActivityMainBinding.inflate(layoutInflater)
```

Если `View` с одинаковым ID присутствует только в части конфигураций макета, соответствующее свойство в binding-классе помечается как nullable, что заставляет явно обработать этот случай.

### Доступ к View в Activity {#view-binding-dostup-k-view-v-activity}

В `Activity` binding создаётся в `onCreate`, а корневое представление `binding.root` передаётся в `setContentView(binding.root)`.

```kotlin
class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.welcomeTextView.text = getString(R.string.welcome_message)
    }
}
```

Поскольку `onCreate` вызывается один раз при создании `Activity`, хранение ссылки в `lateinit var binding` здесь безопасно.

### Использование во Fragment {#view-binding-ispolzovanie-vo-fragment}

Во `Fragment` разметка надувается в `onCreateView`, а настройка слушателей и подписка на UI-состояние обычно выполняются в `onViewCreated`, когда представление гарантированно создано.

```kotlin
class ProfileFragment : Fragment(R.layout.fragment_profile) {

    private var _binding: FragmentProfileBinding? = null
    private val binding get() = checkNotNull(_binding) { "Binding is accessed outside view lifecycle" }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentProfileBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        binding.saveButton.setOnClickListener {
            // действие при нажатии
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
```

### Жизненный цикл binding во Fragment {#view-binding-zhiznennyy-cikl-binding-vo-fragment}

Фрагмент может пережить своё представление (например, при переходе в back stack, когда view уничтожается в `onDestroyView`, а сам объект `Fragment` остаётся в памяти). Если не обнулить ссылку на binding в `onDestroyView`, старое дерево `View` может удерживаться в памяти и приводить к утечкам и обращениям к разрушенным элементам.

> [!CAUTION]
> Никогда не оставляйте ненулёвую ссылку на binding фрагмента после `onDestroyView()` и не обращайтесь к `binding` за пределами интервала между `onCreateView()` и `onDestroyView()`. Это частый источник утечек памяти и ошибок с мёртвыми `View`.

### Отличие View Binding от findViewById {#view-binding-otlichie-view-binding-ot-findviewbyid}

`findViewById` ищет представление по ID во время выполнения и возвращает базовый тип `View`, который нужно приводить к нужному классу, рискуя получить `NullPointerException` при опечатке или `ClassCastException` при несоответствии типов. View Binding генерирует готовые типизированные поля на этапе компиляции, поэтому ошибки выявляются сразу при сборке.

### Отличие View Binding от Data Binding {#view-binding-otlichie-view-binding-ot-data-binding}

View Binding предназначен исключительно для безопасного доступа к `View` из кода — он не добавляет выражений и привязки данных внутрь XML и не требует обработки аннотаций для binding-выражений. Data Binding позволяет привязывать переменные и выражения прямо в XML-разметке, но усложняет макеты, замедляет сборку и усложняет отладку логики, размазанной между Kotlin и XML.

| Критерий | `findViewById` | View Binding | Data Binding |
| :--- | :--- | :--- | :--- |
| Безопасность типов и null | Проверка в runtime | Проверка на этапе компиляции | Проверка на этапе компиляции |
| Выражения в XML | Нет | Нет | Есть (переменные, выражения, двусторонний биндинг) |
| Скорость сборки и простота | Простой вызов | Быстро, минимум настроек в XML | Тяжелее за счёт генерации и выражений в XML |

:::cards

* **Типобезопасность вместо `findViewById`**
  * Прямой доступ к элементам через сгенерированный класс.
  * Ошибки в ID ловятся при компиляции, а не при запуске.
* **Чистый XML без логики**
  * В отличие от Data Binding, логика остаётся в Kotlin-коде.
  * Разметку проще читать и поддерживать.
* **Контроль жизненного цикла фрагмента**
  * Обязательно очищайте ссылку в `onDestroyView()`.
  * Обращайтесь к `binding` только пока view существует.
:::

### Практика

1. Включите `viewBinding = true` в `build.gradle.kts` учебного модуля и проверьте генерацию класса для существующего layout.
2. Переведите `Activity` с `findViewById` на `ActivityMainBinding`.
3. Реализуйте `Fragment` с паттерном `_binding` / `binding` и очисткой в `onDestroyView()`.
4. Проверьте поведение при скрытии и повторном открытии фрагмента в back stack.
5. Сравните небольшой экран на View Binding и подходы с `findViewById` и Data Binding по читаемости и сопровождаемости.

### Самопроверка

* \[ \] Я знаю, как включить View Binding в `build.gradle.kts`.
* \[ \] Я понимаю, по какому принципу именуются сгенерированные binding-классы.
* \[ \] Я умею подключать View Binding в `Activity`.
* \[ \] Я правильно управляю жизненным циклом binding во `Fragment` и обнуляю его в `onDestroyView`.
* \[ \] Я могу объяснить отличия View Binding от `findViewById`.
* \[ \] Я понимаю разницу между View Binding и Data Binding.
* \[ \] Я не переношу сложную логику внутрь XML-макетов.
* \[ \] Я не обращаюсь к `binding` фрагмента вне жизненного цикла его `View`.

#### Мини-шпаргалка

* **Когда включаем в модуле** — `buildFeatures { viewBinding = true }`
* **Когда надуваем в `Activity`** — `ActivityMainBinding.inflate(layoutInflater)`
* **Когда чистим во `Fragment`** — `_binding = null` в `onDestroyView()`
* **Когда нужен корень макета** — `binding.root`
* **Когда элемент только в части конфигураций** — проверяем nullable-свойство binding

> **Запомнить:** View Binding даёт безопасный доступ к `View` без ручного `findViewById` и лишней логики в XML, а во `Fragment` требует обязательного обнуления в `onDestroyView()`.

## 8. RecyclerView Basics {#recyclerview-basics}

`RecyclerView` — основной компонент классической View System для отображения больших, динамических или прокручиваемых списков и сеток. Вместо создания тысяч `View` под каждый элемент данных он работает в связке с адаптером, держателем представлений и менеджером компоновки.

Понимание архитектуры `RecyclerView` и переиспользования `ViewHolder` критично для плавной прокрутки (`60+ fps`) и экономии памяти на списках любой длины.

### RecyclerView {#recyclerview-komponent}

Сам `RecyclerView` выступает контейнером прокрутки и координатором: он делегирует раскладку элементов `LayoutManager`, получение данных и создание/привязку элементов — `Adapter`, а анимации и переиспользование — внутренним механизмам.

`RecyclerView` нужен для эффективного отображения списков и сеток с большим или переменным числом элементов, где создание отдельного `View` под каждый элемент было бы расточительным по памяти и времени. Адаптер (`Adapter`) связывает набор данных с представлениями (решает, сколько элементов, какой тип у строки и как заполнить карточку данными), а `ViewHolder` хранит ссылки на `View` одной строки, чтобы не искать их заново при каждой привязке. `RecyclerView` переиспользует `ViewHolder`, потому что видимая на экране часть списка обычно состоит из десятка-другого элементов, даже если данных тысячи: выходящие за экран держатели возвращаются в пул и переиспользуются для новых строк, избавляя от постоянных аллокаций и вызовов `inflate` во время прокрутки.

### Adapter {#recyclerview-adapter}

`RecyclerView.Adapter` реализует базовый контракт между данными и элементами списка: `onCreateViewHolder` создаёт новый `ViewHolder`, `onBindViewHolder` заполняет его данными по позиции, а `getItemCount` возвращает количество элементов.

### ViewHolder {#recyclerview-viewholder}

`RecyclerView.ViewHolder` инкапсулирует корневое представление элемента и ссылки на его дочерние `View` (обычно через binding). Привязка данных к конкретному элементу выносится в метод `bind(item)` внутри `ViewHolder`.

```kotlin
class TaskViewHolder(
    private val binding: ItemTaskBinding,
    private val onItemClick: (TaskUi) -> Unit
) : RecyclerView.ViewHolder(binding.root) {

    fun bind(item: TaskUi) {
        binding.titleTextView.text = item.title
        binding.root.setOnClickListener { onItemClick(item) }
    }
}
```

### LayoutManager {#recyclerview-layoutmanager}

`LayoutManager` отвечает за измерение и позиционирование элементов внутри `RecyclerView` и задаёт направление прокрутки. Без установленного `LayoutManager` список не сможет корректно расположить элементы на экране.

### LinearLayoutManager и GridLayoutManager {#recyclerview-linearlayoutmanager-i-gridlayoutmanager}

`LinearLayoutManager` выстраивает элементы в один вертикальный или горизонтальный ряд — это стандартный выбор для лент новостей, чатов, настроек и списков задач. `GridLayoutManager` размещает элементы в сетке с заданным числом столбцов или строк и подходит для каталогов, галерей и плиток.

```kotlin
binding.tasksRecyclerView.layoutManager = LinearLayoutManager(requireContext())
```

### Передача списка данных {#recyclerview-peredacha-spiska-dannyh}

Список передаётся в адаптер из слоя представления или контроллера, когда обновляется состояние экрана. Важно передавать неизменяемый список или новую копию списка при изменении данных, чтобы избежать скрытых мутаций и рассинхронизации состояния.

### Обработка нажатий на элементы {#recyclerview-obrabotka-nazhatiy-na-elementy}

Обработчик клика лучше передавать в адаптер/ViewHolder как коллбэк (`(TaskUi) -> Unit`), чтобы адаптер оставался переиспользуемым и не знал о навигации, `Fragment` или `Activity`.

> [!WARNING]
> Не храните внутри `ViewHolder` устаревшую ссылку на элемент списка, полученную по `bindingAdapterPosition` вне `bind(item)`, и следите, чтобы слушатели кликов корректно работали с актуальным элементом при переиспользовании держателя.

### ListAdapter и DiffUtil (назначение и базовое применение) {#recyclerview-listadapter-i-diffutil}

`ListAdapter` — надстройка над `RecyclerView.Adapter`, которая работает с `DiffUtil.ItemCallback` и асинхронно вычисляет разницу между старым и новым списком в фоне. Вместо грубого `notifyDataSetChanged()`, который перерисовывает весь список без понимания изменений, `DiffUtil` определяет, какие элементы добавлены, удалены, перемещены или изменились.

```kotlin
class TaskDiffCallback : DiffUtil.ItemCallback<TaskUi>() {
    override fun areItemsTheSame(oldItem: TaskUi, newItem: TaskUi): Boolean {
        return oldItem.id == newItem.id
    }

    override fun areContentsTheSame(oldItem: TaskUi, newItem: TaskUi): Boolean {
        return oldItem == newItem
    }
}

class TaskListAdapter(
    private val onItemClick: (TaskUi) -> Unit
) : ListAdapter<TaskUi, TaskViewHolder>(TaskDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TaskViewHolder {
        val inflater = LayoutInflater.from(parent.context)
        val binding = ItemTaskBinding.inflate(inflater, parent, false)
        return TaskViewHolder(binding, onItemClick)
    }

    override fun onBindViewHolder(holder: TaskViewHolder, position: Int) {
        holder.bind(getItem(position))
    }
}
```

Для обновления списка достаточно вызвать `adapter.submitList(newItems)`.

| Подход | Как работает | Когда применять |
| :--- | :--- | :--- |
| `LinearLayoutManager` | Линейный список по вертикали/горизонтали | Ленты, списки записей, меню |
| `GridLayoutManager` | Сетка с заданным числом колонок/строк | Галереи, каталоги карточек |
| `ListAdapter` + `DiffUtil` | Точечное сравнение списков и анимации изменений | Динамические списки с добавлением/удалением/обновлением |

:::cards

* **Переиспользование вместо создания заново**
  * `ViewHolder` удерживает ссылки на `View` и повторно используется при прокрутке.
  * Снижает нагрузку на память и сборщик мусора.
* **Разделение ответственности**
  * `LayoutManager` отвечает за раскладку, `Adapter` — за данные и привязку.
  * Коллбэки кликов выносят действие наружу из адаптера.
* **Точечные обновления через `DiffUtil`**
  * `areItemsTheSame` сверяет уникальный ID, `areContentsTheSame` — содержимое.
  * `submitList` обновляет список аккуратно и предсказуемо.
:::

### Практика

1. Создайте макет строки `item_note.xml` с заголовком и текстом заметки и подключите View Binding.
2. Реализуйте `ListAdapter` с `DiffUtil.ItemCallback` для списка заметок и обработкой клика по строке.
3. Подключите вертикальный `LinearLayoutManager` и проверьте обновление списка через `submitList`.
4. Переключите менеджер компоновки на `GridLayoutManager` с двумя колонками и сравните отображение.
5. Проверьте поведение списка при добавлении нового элемента в начало и удалении элемента из середины.

### Самопроверка

* \[ \] Я понимаю, зачем нужен `RecyclerView` и какова роль `Adapter` и `ViewHolder`.
* \[ \] Я могу объяснить, почему `RecyclerView` переиспользует `ViewHolder`.
* \[ \] Я умею настраивать `LinearLayoutManager` и `GridLayoutManager`.
* \[ \] Я передаю обработчик нажатий на элемент через коллбэк, а не зашиваю навигацию в адаптер.
* \[ \] Я понимаю разницу между проверкой идентичности (`areItemsTheSame`) и содержимого (`areContentsTheSame`) в `DiffUtil`.
* \[ \] Я использую `submitList` для обновления данных в `ListAdapter`.
* \[ \] Я избегаю `notifyDataSetChanged()` там, где уместен точечный diff.
* \[ \] Я слежу за тем, чтобы в `bind(item)` сбрасывались или перезаписывались все зависимые состояния строки.

#### Мини-шпаргалка

* **Когда задаём линейный список** — `recyclerView.layoutManager = LinearLayoutManager(context)`
* **Когда задаём сетку** — `recyclerView.layoutManager = GridLayoutManager(context, 2)`
* **Когда сверяем ID элемента** — `oldItem.id == newItem.id`
* **Когда сверяем содержимое** — `oldItem == newItem`
* **Когда отдаём новый список** — `adapter.submitList(updatedList)`

> **Запомнить:** `RecyclerView` остаётся быстрым за счёт связки `LayoutManager`, `Adapter` и переиспользуемых `ViewHolder`, а `ListAdapter` с `DiffUtil` помогает обновлять списки без лишней перерисовки.

## 9. Styles, Themes и Material 3 {#styles-themes-i-material-3}

Стили, темы и Material 3 позволяют задавать единый визуальный язык приложения: цвета, типографику, формы, отступы и поведение компонентов. Вместо ручного дублирования атрибутов в десятках макетов вы управляете оформлением централизованно.

Понимание разницы между стилем и темой, а также принципов Material 3 и динамических цветов помогает поддерживать согласованный интерфейс в светлой и тёмной темах.

### Styles и Themes {#styles-i-themes}

Стиль (`<style>`) — это набор атрибутов оформления, который применяется к конкретному элементу или группе элементов (например, к кнопке или текстовому полю). Тема (`<style>`) — это тоже ресурс стиля, но применяется ко всей `Activity`, приложению или поддереву экрана и задаёт значения тематических атрибутов (`?attr/...`), на которые опираются компоненты и стили.

### Наследование стилей {#nasledovanie-stiley}

Стили поддерживают наследование, чтобы расширять базовое оформление без копирования всех свойств. В XML наследование задаётся через атрибут `parent` (для внешних/системных/Material-стилей) или через точечную нотацию имени (`ParentStyle.ChildStyle` для собственных стилей в том же модуле).

```xml
<style name="Theme.App.Base" parent="Theme.Material3.DayNight.NoActionBar">
    <item name="colorPrimary">@color/brand_primary</item>
</style>
```

Аккуратное наследование упрощает поддержку: изменение базового стиля автоматически отражается на производных вариантах.

### Цветовые и типографические ресурсы {#cvetovye-i-tipograficheskie-resursy}

Цвета выносятся в `res/values/colors.xml` (и переопределяются в квалификаторах вроде `values-night/colors.xml`), а текстовые стили и типографика — в стили или типографическую шкалу. Это разделяет палитру бренда и конкретные места её применения.

### Material 3 (Material Design 3) {#material-3-material-design-3}

Material 3 — актуальная система дизайна от Google с обновлёнными цветовыми ролями (`colorPrimary`, `colorOnPrimary`, `colorSurface`, `colorSurfaceContainer`, `colorOnSurfaceVariant` и др.), типографической шкалой и компонентами. Она помогает выстраивать контрастные и выразительные интерфейсы с поддержкой современных возможностей платформы.

### Dynamic Color (Material You) {#dynamic-color-material-you}

Dynamic Color формирует палитру темы на основе обоев пользователя (на поддерживаемых версиях Android), подстраивая акценты и поверхности под персональный стиль устройства. В приложении его можно подключить через `DynamicColors.applyToActivitiesIfAvailable(application)` (или соответствующие API в Compose).

```kotlin
class App : Application() {
    override fun onCreate() {
        super.onCreate()
        DynamicColors.applyToActivitiesIfAvailable(this)
    }
}
```

Проверяйте контраст текста и читаемость элементов при включённых динамических цветах, особенно поверх картинок и полупрозрачных слоёв.

### Светлая и тёмная тема (DayNight) {#svetlaya-i-temnaya-tema-daynight}

Использование родительских тем с `DayNight` позволяет переключаться между светлым и тёмным оформлением в зависимости от системной настройки пользователя или выбранного режима в приложении (`AppCompatDelegate.setDefaultNightMode`).

> [!TIP]
> В тёмной теме избегайте чисто чёрного (`#000000`) и чисто белого (`#FFFFFF`) фона/текста в больших объёмах, если это вызывает резкий контраст и ореолы; опирайтесь на ролевые цвета поверхностей и текста из Material 3.

### MaterialButton и TextInputLayout {#materialbutton-i-textinputlayout}

Компоненты Material 3 (`MaterialButton`, `TextInputLayout` и другие) автоматически считывают атрибуты текущей темы (`?attr/...`). Благодаря этому смена палитры или переход на тёмную тему меняют внешний вид кнопок и полей ввода согласованно.

### Использование theme attributes {#ispolzovanie-theme-attributes}

Обращение к атрибутам темы через `?attr/...` делает разметку и стили гибкими: один и тот же макет может корректно выглядеть в разных темах или экранах без дублирования XML-файлов.

```xml
<TextView
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:background="?attr/colorSurfaceContainer"
    android:textColor="?attr/colorOnSurface" />
```

### Отличие style от theme {#otlichie-style-ot-theme}

Главное отличие в области применения и наборе доступных атрибутов: **style** задаёт оформление отдельного элемента (`View` или компонента) и применяется точечно через `style="..."`, а **theme** задаёт контекст оформления для всей `Activity` или приложения и определяет значения тематических атрибутов (`?attr/...`), которые могут читать разные элементы и стили.

> [!IMPORTANT]
> Не путайте атрибут `style="..."` у конкретного `View` с темой `Activity`/приложения (`android:theme="..."`): тема задаёт среду и значения `?attr/...`, а стиль настраивает конкретный виджет.

| Аспект | Style | Theme |
| :--- | :--- | :--- |
| Область действия | Конкретный `View` / компонент | Вся `Activity`, окно или приложение |
| Способ подключения | `style="@style/..."` в XML | `android:theme="@style/..."` или `setTheme(...)` |
| Роль в системе | Настраивает свойства элемента | Задаёт значения `?attr/...` для иерархии |

:::cards

* **Единая система Material 3**
  * Используйте ролевые цвета (`colorPrimary`, `colorSurface`, `colorOnSurface`).
  * Сохраняйте согласованность между компонентами.
* **Поддержка `DayNight` и Dynamic Color**
  * Проверяйте экраны в светлой и тёмной темах.
  * Учитывайте адаптацию палитры под настройки пользователя.
* **Разделение `style` и `theme`**
  * Стили — для конкретных элементов, темы — для контекста экрана и приложения.
  * Опирайтесь на `?attr/...` вместо жёстких значений.
:::

### Практика

1. Настройте тему приложения на базе `Theme.Material3.DayNight.NoActionBar` и определите базовые ролевые цвета.
2. Создайте собственный стиль кнопки и стиль текстового поля с наследованием от стилей Material 3.
3. Подключите `DynamicColors.applyToActivitiesIfAvailable(this)` в `Application` и проверьте работу экрана.
4. Переключите тему устройства между светлой и тёмной и убедитесь, что текст и границы остаются читаемыми.
5. Сравните на практике эффект от изменения атрибута в `style` элемента и в `theme` активности.

### Самопроверка

* \[ \] Я понимаю разницу между `style` и `theme`.
* \[ \] Я умею наследовать стили через `parent` и точечную нотацию.
* \[ \] Я использую ролевые цвета Material 3 и атрибуты темы (`?attr/...`).
* \[ \] Я знаю, как работает Dynamic Color и зачем проверять контраст.
* \[ \] Я проверяю экраны в светлой и тёмной темах (`DayNight`).
* \[ \] Я выношу цвета и стили в соответствующие ресурсы вместо дублирования.
* \[ \] Я понимаю, как компоненты вроде `MaterialButton` и `TextInputLayout` берут значения из темы.
* \[ \] Я избегаю жёстких цветов там, где они ломают тёмную тему.

#### Мини-шпаргалка

* **Когда задаём цвет из темы** — `android:textColor="?attr/colorOnSurface"`
* **Когда наследуем стиль M3** — `parent="Widget.Material3.Button"`
* **Когда включаем Dynamic Color** — `DynamicColors.applyToActivitiesIfAvailable(this)`
* **Когда используем DayNight** — `parent="Theme.Material3.DayNight.NoActionBar"`
* **Когда применяем стиль к View** — `style="@style/Widget.App.Button"`

> **Запомнить:** `Theme` задаёт общую среду и значения `?attr/...` для экрана или приложения, а `Style` оформляет конкретный компонент в рамках этой среды.

## 10. Размеры и Accessibility {#razmery-i-accessibility}

Интерфейс Android запускается на смартфонах разных диагоналей, планшетах, складных устройствах и экранах с нестандартными пропорциями, а также используется людьми с разными зрительными, моторными и когнитивными потребностями. Грамотная работа с единицами измерения, адаптивностью и доступностью делает приложение пригодным для всех пользователей.

Нарушение этих правил приводит к обрезанному тексту, мелким кнопкам, нечитаемым надписям при крупном шрифте и недоступным элементам для экранных читалок.

### px, dp и sp {#razmery-i-accessibility-px-dp-i-sp}

* `px` (пиксель) — физическая точка матрицы экрана; напрямую использовать `px` в разметке почти никогда не стоит, так как на экранах с разной плотностью один и тот же `px` будет иметь разный физический размер.
* `dp` (density-independent pixel) — виртуальная единица, нормализованная относительно `160 dpi` (`1dp = 1px` на экране `160 dpi`), чтобы размеры и отступы выглядели сопоставимо по физическому размеру на разных экранах.
* `sp` (scale-independent pixel) — единица для размеров шрифта, похожая на `dp`, но дополнительно учитывающая пользовательский коэффициент масштабирования текста в системе.

### Density и Display Metrics {#razmery-i-accessibility-density-i-display-metrics}

Плотность экрана (`density` / `dpi`) показывает, сколько физических пикселей приходится на дюйм экрана. `DisplayMetrics` и конфигурация ресурсов позволяют узнать актуальные метрики экрана и плотность, чтобы корректно рассчитывать размеры и адаптивные пороги.

### Использование dimens resources {#razmery-i-accessibility-ispolzovanie-dimens-resources}

Размеры, отступы и радиусы выносят в `res/values/dimens.xml` (и при необходимости переопределяют в квалификаторах вроде `values-sw600dp/dimens.xml`). Это централизует значения и избавляет от магических чисел в XML и Kotlin.

```xml
<resources>
    <dimen name="screen_padding">16dp</dimen>
    <dimen name="min_touch_target">48dp</dimen>
</resources>
```

### Разные размеры и плотности экранов {#razmery-i-accessibility-raznye-razmery-i-plotnosti-ekranov}

Нельзя рассчитывать только на фиксированные размеры экрана, потому что у пользователей разные устройства (компактные телефоны, большие смартфоны, планшеты, складные экраны), меняется размер окна в многооконном режиме, а текст и локализации имеют разную длину. Фиксированные размеры или жёсткая привязка к одному соотношению сторон приводят к обрезанию контента, наложению элементов или пустым полям.

**Responsive layout** (отзывчивая разметка) плавно подстраивается под доступную ширину и высоту через гибкие контейнеры, веса, ограничения и проценты. **Adaptive layout** (адаптивная разметка) меняет саму структуру или компоновку интерфейса при переходе через пороговые значения размера экрана/окна — например, перестраивает одноколоночный список в двухколоночный вид или меняет навигацию.

**Window size class** — стандартизированная категоризация ширины и высоты окна (например, compact, medium, expanded), которая помогает принимать архитектурные решения по компоновке экрана и навигации вместо привязки к конкретной модели телефона.

Интерфейс должен поддерживать изменение размера окна и ориентации, потому что пользователи поворачивают устройство, работают в разделённом окне (`split-screen`) или разворачивают складной экран на лету; при этом нельзя терять состояние экрана и ломать вёрстку.

### contentDescription {#razmery-i-accessibility-contentdescription}

**Content description** — текстовое описание элемента интерфейса для сервисов доступности. Оно нужно **TalkBack**, чтобы экранный диктор мог озвучить назначение или состояние визуального элемента (например, иконки или картинки), который не содержит читаемого обычного текста. Если описание отсутствует или написано невнятно, пользователь с нарушением зрения не понимает, что делает элемент.

### Touch target size {#razmery-i-accessibility-touch-target-size}

Минимальная рекомендуемая область касания для интерактивных элементов составляет около `48dp × 48dp`. Слишком маленькие кнопки или плотно стоящие кликабельные элементы вызывают промахи при нажатии, особенно при треморе или на ходу.

### Базовое понимание TalkBack {#razmery-i-accessibility-bazovoe-ponimanie-talkback}

TalkBack — встроенный экранный диктор Android, который озвучивает элементы на экране, позволяет перемещаться свайпами и активировать элементы двойным касанием. При верстке важно следить за логическим порядком обхода элементов, понятными подписями и достаточным размером кликабельных зон.

### Поддержка системного масштабирования шрифта {#razmery-i-accessibility-podderzhka-sistemnogo-masshtabirovaniya-shrifta}

Когда пользователь увеличивает системный размер шрифта, строки текста становятся выше и шире. Если контейнеры имеют жёсткую высоту (`layout_height="40dp"` для многострочного текста) или `maxLines="1"` без продуманного поведения при переполнении, возникают обрезание текста, наложение строк друг на друга или выход текста за пределы карточки.

Не следует кодировать текст напрямую в UI (вместо строковых ресурсов `strings.xml`), потому что так сложнее выполнять локализацию на другие языки, исправлять опечатки в одном месте и поддерживать единую терминологию приложения.

**RTL layout** (right-to-left, справа налево) — направление раскладки интерфейса для языков с письмом справа налево (например, арабского или иврита), где порядок элементов, горизонтальные отступы и направление навигации зеркалятся. В Android для поддержки RTL важно использовать `start` и `end` вместо `left` и `right` и не закладывать жёсткие левосторонние/правосторонние допущения.

| Понятие | Суть | Зачем учитывать в разработке |
| :--- | :--- | :--- |
| Responsive vs Adaptive | Плавная подстройка vs смена компоновки по порогам | Экран корректно работает и на узком телефоне, и на планшете |
| Window size class | Категории размеров окна (compact, medium, expanded) | Единый подход к адаптации структуры экрана и навигации |
| `contentDescription` & TalkBack | Текстовая метка и озвучка экранным диктором | Доступность для пользователей с нарушениями зрения |
| RTL layout & ресурсы | Зеркалирование `start`/`end` и вынос строк в `strings.xml` | Локализация, переводы и корректная работа на RTL-языках |

:::cards

* **`dp` для размеров, `sp` для шрифтов**
  * Защищает физический размер элементов и уважает настройки шрифта.
  * Избегайте жёсткой фиксации высоты текстовых блоков.
* **Локализация и RTL через ресурсы**
  * Храните тексты в `strings.xml`, а горизонтальные связи стройте через `start`/`end`.
  * Упрощает переводы и поддержку языков справа налево.
* **Доступность с первого дня**
  * Делайте зоны касания удобными и задавайте осмысленный `contentDescription`.
  * Проверяйте экран при крупном шрифте и повороте.
:::

### Практика

1. Перенесите отступы и минимальные размеры кнопок экрана в `dimens.xml` и проверьте его на экранах разной ширины.
2. Протестируйте экран при увеличении системного масштаба шрифта и исправьте обрезанные или накладывающиеся элементы.
3. Проверьте все иконки и кнопки на наличие понятного `contentDescription` и достаточной области касания.
4. Замените в разметке `left`/`right` на `start`/`end` там, где это относится к направлению раскладки, и проверьте поведение при смене направления на RTL.
5. Спроектируйте адаптивный вариант экрана для компактного и расширенного окна с учётом window size class.

### Самопроверка

* \[ \] Я объясняю разницу между `px`, `dp` и `sp` и понимаю, почему нельзя полагаться только на фиксированные размеры экрана.
* \[ \] Я различаю responsive и adaptive layout и знаю, что такое window size class.
* \[ \] Я понимаю, зачем поддерживать изменение размера окна и ориентации экрана.
* \[ \] Я знаю, что такое `contentDescription`, зачем нужен TalkBack и какой размер зоны касания считать комфортным.
* \[ \] Я понимаю, какие проблемы возникают при увеличенном системном размере шрифта.
* \[ \] Я выношу тексты в ресурсы вместо хардкода в UI и понимаю, что такое RTL layout.
* \[ \] Я использую `start`/`end` вместо `left`/`right` для корректной работы RTL.
* \[ \] Я проверяю экраны в разных конфигурациях и размерах окна.

#### Мини-шпаргалка

* **Когда задаём размер шрифта** — `16sp`
* **Когда задаём размер/отступ View** — `16dp`
* **Когда нужен размер из ресурсов** — `@dimen/screen_padding`
* **Когда задаём описание для TalkBack** — `android:contentDescription="@string/cd_action"`
* **Когда задаём горизонтальную привязку** — `app:layout_constraintStart_toStartOf`

> **Запомнить:** Надёжный UI не привязан жёстко к одному экрану или шрифту: он опирается на `dp`/`sp`, ресурсы локализации, `start`/`end` для RTL, доступные размеры касания и адаптацию под размер окна.

## 11. Jetpack Compose Basics {#jetpack-compose-basics}

Jetpack Compose — современный декларативный инструментарий построения пользовательского интерфейса для Android от Google. В отличие от императивной View System, где вы вручную находите элементы и меняете их свойства в ответ на события, в Compose вы описываете, как должен выглядеть UI для текущего состояния, а фреймворк сам обновляет нужные части дерева при изменении данных.

Понимание композиции, рекомпозиции, управления состоянием, модификаторов и взаимодействия с существующими View позволяет уверенно писать экраны на Compose и совмещать их с классической разметкой.

### @Composable и composable-функции {#jetpack-compose-basics-composable-funkcii}

Аннотация `@Composable` отмечает функцию как строительный блок пользовательского интерфейса, который может вызываться только из другой `@Composable`-функции или из точки входа Compose (например, `setContent`). Compose-функция описывает UI на основе входных параметров и состояния и не должна полагаться на скрытые побочные эффекты во время отрисовки.

### Column, Row, Box {#jetpack-compose-basics-column-row-box}

Базовые layout-компоненты задают пространственную организацию элементов:

* `Column` располагает дочерние элементы вертикально друг за другом.
* `Row` располагает дочерние элементы горизонтально в ряд.
* `Box` накладывает дочерние элементы друг на друга в одной области (удобно для слоёв, бейджей и наложений).

```kotlin
@Composable
fun ProfileHeader(name: String, subtitle: String, modifier: Modifier = Modifier) {
    Column(modifier = modifier.padding(16.dp)) {
        Text(text = name, style = MaterialTheme.typography.titleLarge)
        Text(text = subtitle, style = MaterialTheme.typography.bodyMedium)
    }
}
```

### Modifier и порядок модификаторов {#jetpack-compose-basics-modifier-i-poryadok}

`Modifier` — цепочка модификаторов, которая задаёт размеры, отступы, фон, кликабельность, скругления и поведение composable-элемента. Порядок вызовов в цепочке критически важен, потому что каждый модификатор оборачивает предыдущий и применяется последовательно: например, `Modifier.padding(16.dp).background(Color.Gray)` добавит отступ снаружи серого фона, а `Modifier.background(Color.Gray).padding(16.dp)` сначала закрасит область, а затем сделает внутренний отступ для содержимого.

```kotlin
Box(
    modifier = Modifier
        .padding(16.dp)
        .clip(RoundedCornerShape(12.dp))
        .background(MaterialTheme.colorScheme.surfaceContainer)
        .clickable { /* действие */ }
        .padding(12.dp)
) {
    Text(text = "Карточка")
}
```

### Text, Button, Image, TextField {#jetpack-compose-basics-bazovye-komponenty}

Основные элементы Material 3 в Compose предоставляют готовые компоненты: `Text` для вывода текста, `Button` (и его варианты) для действий, `Image` для отображения изображений (в том числе через `painterResource` или интеграцию с Coil) и `TextField` / `OutlinedTextField` для ввода текста. В декларативном стиле `TextField` отображает переданное `value` и сообщает об изменениях через `onValueChange`.

### LazyColumn и items {#jetpack-compose-basics-lazycolumn-i-items}

`LazyColumn` — ленивый вертикальный список в Compose, который создаёт и композирует только видимые элементы (плюс небольшой буфер) вместо отрисовки всего списка сразу. Внутри `LazyColumn` используют `items(list, key = { it.id }) { item -> ... }`, чтобы эффективно обновлять элементы и сохранять их состояние при изменениях списка.

```kotlin
@Composable
fun ItemList(items: List<String>, modifier: Modifier = Modifier) {
    LazyColumn(modifier = modifier) {
        items(items = items, key = { it }) { title ->
            Text(
                text = title,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp)
            )
        }
    }
}
```

### remember и mutableStateOf {#jetpack-compose-basics-remember-i-mutablestateof}

`mutableStateOf` создаёт наблюдаемое состояние (`MutableState`), чтение которого внутри composable подписывает этот участок композиции на изменения. Функция `remember` сохраняет вычисленное значение или объект состояния в памяти на протяжении рекомпозиций внутри текущего узла композиции, чтобы он не пересоздавался при каждой перерисовке.

`remember` хранит значение в памяти композиции пока жив узел, но сбрасывается при пересоздании активности/процесса; `rememberSaveable` дополнительно сохраняет значения через механизм `SavedState` (например, при повороте экрана или временном воссоздании активности).

**State hoisting** — паттерн выноса состояния из composable-функции вверх к вызывающему компоненту или `ViewModel`, чтобы функция принимала значение (`value: T`) и события изменения (`onValueChange: (T) -> Unit`). Это делает компонент более переиспользуемым, тестируемым и избавляет от дублирования источника истины.

```kotlin
@Composable
fun CounterRow(
    count: Int,
    onIncrement: () -> Unit,
    modifier: Modifier = Modifier
) {
    Row(modifier = modifier.padding(16.dp)) {
        Text(text = "Счётчик: $count")
        Button(onClick = onIncrement) {
            Text(text = "+1")
        }
    }
}
```

Выполнять сетевые запросы прямо внутри тела composable нельзя, потому что composable-функции могут вызываться повторно при рекомпозиции, вызываться в произвольном порядке или пропускаться оптимизатором, а также выполняться без привязки к жизненному циклу запроса; сетевую работу нужно выносить в слой данных / `ViewModel` с корутинами и запускать side effects осознанно через соответствующие API Compose.

### @Preview {#jetpack-compose-basics-preview}

Аннотация `@Preview` позволяет просматривать composable-функции прямо в Android Studio без запуска приложения на устройстве или эмуляторе. Можно создавать несколько превью с разными параметрами, темами или размерами экрана.

```kotlin
@Preview(showBackground = true)
@Composable
private fun ProfileHeaderPreview() {
    MaterialTheme {
        ProfileHeader(name = "Анна", subtitle = "Android-разработчик")
    }
}
```

### ComposeView в XML-экране {#jetpack-compose-basics-composeview-v-xml-ekrane}

`ComposeView` — классический `View`, который позволяет встроить Compose-контент внутрь существующего XML-макета (`Activity`, `Fragment` или `RecyclerView`). Это помогает внедрять Compose постепенно без полной переписи всего приложения.

```kotlin
val composeView = binding.composeContainer
composeView.setContent {
    MaterialTheme {
        Text(text = "Встроенный блок на Compose")
    }
}
```

> [!NOTE]
> `MaterialTheme` опирается на `CompositionLocal` — механизм неявной передачи значений (таких как `colorScheme`, `typography`, `shapes`, `LocalContext`) вниз по дереву композиции без прокидывания каждого параметра через все промежуточные функции.

Для отображения состояний `loading`, `content` и `error` на одном экране в Compose обычно описывают sealed-интерфейс или data-класс состояния экрана (например, `UiState.Loading`, `UiState.Error(message)`, `UiState.Content(items)`) и ветвятся по нему внутри composable: при `Loading` показывают индикатор загрузки, при `Error` — сообщение об ошибке и кнопку повтора, а при `Content` — основной контент экрана.

| Тема | Главная идея | Практический вывод |
| :--- | :--- | :--- |
| Декларативный UI vs View | UI описывается как функция от состояния | Не меняем `View` вручную по кускам, обновляем состояние |
| Composition и Recomposition | Первичное построение дерева и точечное обновление | Чтение `State` запускает рекомпозицию только зависимых мест |
| `remember` vs `rememberSaveable` | В памяти композиции vs переживает пересоздание UI | Для сохранения при повороте/смерти процесса берём `rememberSaveable` |
| State hoisting | Состояние вверх, события вниз | Делает компоненты переиспользуемыми и предсказуемыми |

:::cards

* **Рекомпозиция по чтению состояния**
  * Compose перерисовывает только те области, где читается изменившийся `State`.
  * Держите composable-функции чистыми и без сетевых вызовов внутри тела.
* **Порядок `Modifier` имеет значение**
  * Каждый модификатор применяется по очереди в цепочке.
  * Проверяйте взаимное влияние `padding`, `background`, `clip` и `clickable`.
* **Постепенная миграция через `ComposeView`**
  * Позволяет встраивать Compose в существующие XML-экраны и фрагменты.
  * Удобно для поэтапного перехода команды на Compose.
:::

### Практика

1. Напишите composable-функцию карточки товара с `Column`, `Row` и `Box` и просмотрите её через `@Preview`.
2. Продемонстрируйте разницу порядка модификаторов на примере `padding` и `background`.
3. Реализуйте экран со счётчиком и полем ввода, применив `remember`, `rememberSaveable` и state hoisting.
4. Создайте список элементов на базе `LazyColumn` и `items` с указанием стабильного `key`.
5. Опишите состояние экрана с ветками `Loading`, `Content` и `Error` и отрисуйте каждое состояние в Compose.

### Самопроверка

* \[ \] Я понимаю, что такое Jetpack Compose и чем декларативный UI отличается от императивного View System.
* \[ \] Я знаю, что означает `@Composable` и как работают Composition и Recomposition.
* \[ \] Я понимаю назначение `remember` и разницу между `remember` и `rememberSaveable`.
* \[ \] Я умею применять state hoisting и объяснять его пользу.
* \[ \] Я понимаю, что такое `Modifier`, почему важен его порядок и как работают `Column`, `Row`, `Box` и `LazyColumn`.
* \[ \] Я знаю, почему нельзя делать сетевые запросы внутри тела composable и как устроены `MaterialTheme` и `CompositionLocal`.
* \[ \] Я умею показывать `loading`, `content` и `error` состояния на одном экране и встраивать `ComposeView` в XML.
* \[ \] Я использую `@Preview` для быстрой проверки компонентов.

#### Мини-шпаргалка

* **Когда объявляем UI-функцию** — `@Composable fun Screen(...)`
* **Когда храним состояние при рекомпозиции** — `remember { mutableStateOf(...) }`
* **Когда сохраняем при повороте/воссоздании** — `rememberSaveable { mutableStateOf(...) }`
* **Когда рисуем ленивый список** — `LazyColumn { items(list) { ... } }`
* **Когда встраиваем Compose в XML** — `composeView.setContent { ... }`

> **Запомнить:** В Jetpack Compose интерфейс — это функция от состояния: управляйте состоянием через `remember` / `rememberSaveable` и state hoisting, следите за порядком `Modifier` и не кладите сетевые вызовы в тело composable.

## Итоговая самопроверка категории {#itogovaya-samoproverka}

Перед переходом к следующим модулям проверьте, что вы уверенно ориентируетесь как в классической верстке на XML и `View`, так и в базовых концепциях Jetpack Compose:

* \[ \] Я уверенно настраиваю `TextView`, `Button` / `MaterialButton`, `ImageView` и `EditText` / `TextInputLayout`.
* \[ \] Я умею выбирать между `LinearLayout`, `FrameLayout` и `ConstraintLayout` и избегать лишней вложенности.
* \[ \] Я безопасно работаю с View Binding в `Activity` и `Fragment` (с очисткой в `onDestroyView`).
* \[ \] Я строю списки на `RecyclerView` с `ListAdapter` и `DiffUtil` и понимаю переиспользование `ViewHolder`.
* \[ \] Я использую темы Material 3, ролевые цвета, `DayNight` и понимаю разницу между стилем и темой.
* \[ \] Я учитываю `dp`/`sp`, размеры окна, локализацию, RTL, крупный шрифт и доступность (`TalkBack`, `contentDescription`, зоны касания).
* \[ \] Я понимаю базовые принципы Jetpack Compose (`@Composable`, `Composition`/`Recomposition`, `remember`/`rememberSaveable`, state hoisting, `Modifier`, `LazyColumn`, `MaterialTheme`/`CompositionLocal`, `ComposeView`).

## Источники и документация {#istochniki-i-dokumentaciya}

### View System и разметка

* [Руководство по View binding](https://developer.android.com/topic/libraries/view-binding)
* [Руководство по RecyclerView](https://developer.android.com/develop/ui/views/layout/recyclerview)
* [Руководство по ConstraintLayout](https://developer.android.com/develop/ui/views/layout/constraintlayout)

### Material Design 3 и доступность

* [Material Design 3 в Jetpack Compose](https://developer.android.com/develop/ui/compose/designsystems/material3)
* [Заметки о релизах Compose Material 3](https://developer.android.com/jetpack/androidx/releases/compose-material3)
* [Доступность в Android](https://developer.android.com/guide/topics/ui/accessibility)

### Jetpack Compose

* [Состояние в Jetpack Compose](https://developer.android.com/develop/ui/compose/state)
* [Модификаторы в Jetpack Compose](https://developer.android.com/develop/ui/compose/modifiers)
* [Использование View внутри Compose](https://developer.android.com/develop/ui/compose/migrate/interoperability-apis/views-in-compose)