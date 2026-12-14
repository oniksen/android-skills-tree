# Тестирование в Android

**Уровень:** Junior
**Категория:** Тестирование
**Язык:** Kotlin
**Кратко:** Практическое руководство по unit-тестам в JUnit и корутинах, UI-тестам в Espresso и тестовым двойникам в MockK для Android-разработчика уровня Junior.

## 1. JUnit и Unit Testing Basics {#junit-i-unit-testing}

Unit-тестирование проверяет изолированный фрагмент логики приложения — функцию, класс, use case или `ViewModel` — без запуска Android-эмулятора и реальных внешних систем. Локальные unit-тесты выполняются на JVM быстрее UI-тестов и помогают ловить регрессии сразу после правки кода. Хороший unit-тест детерминирован: при одинаковых входных данных и настройках он стабильно даёт одинаковый результат независимо от времени суток, сети или порядка запуска тестов.

:::cards
- **Unit-тест** — быстрая проверка одного класса или функции в изоляции на JVM.
- **Assertion** — явная проверка фактического результата против ожидаемого значения.
- **AAA (Arrange-Act-Assert)** — структура теста из подготовки данных, вызова и проверки.
- **Test coverage** — доля покрытого тестами кода, но не гарантия его корректности.
:::

Тестовое покрытие (test coverage) показывает, какие строки или ветки кода выполнились во время тестов, но не отвечает на вопрос, проверяет ли тест нужные бизнес-условия. Стопроцентное покрытие может легко сочетаться с тестами без сильных утверждений (`assert`), которые проходят даже при неверной логике. Поэтому ориентироваться стоит на критичные сценарии и граничные случаи, а покрытие использовать лишь как подсказку о непроверенных ветках.

| Уровень теста | Где запускается | Что проверяет | Стоимость и скорость |
| :--- | :--- | :--- | :--- |
| Unit test | Локальный JVM | Логику классов, use case, `ViewModel` в изоляции | Очень быстрый, дешёвый в поддержке |
| Integration test | JVM или устройство/эмулятор | Взаимодействие нескольких компонентов или слоёв | Средняя скорость, выше сложность среды |
| UI test | Устройство или эмулятор | Пользовательский интерфейс и сценарии на экране | Медленнее, чувствителен к задержкам и анимациям |

В Kotlin-проектах Android тесты в `src/test` обычно строятся поверх JUnit: метод с аннотацией `@Test` запускается тестовым раннером как отдельный сценарий. Аннотации `@Before` и `@After` задают подготовительный и очищающий код вокруг каждого тестового метода, чтобы тесты не оставляли после себя общее мусорное состояние.

> [!WARNING]
> Не храните изменяемое состояние в полях класса без сброса в `@Before` или подмены `Dispatcher` для `Dispatchers.Main` в локальных тестах. Утечка состояния между тестами приводит к флаки-ошибкам, когда тест падает только при запуске в общем наборе.

### Назначение Unit Testing {#naznachenie-unit-testing}

Назначение unit-теста — дать разработчику быструю и надёжную обратную связь о работе конкретной единицы логики без поднятия экрана, базы данных или сетевого клиента. В Android это особенно ценно для бизнес-правил, валидации форм, расчёта цен и состояний экрана в `ViewModel`.

Граница применимости unit-теста проходит там, где логика зависит от реального Android-контекста, верстки экрана или сторонних сервисов. Если тест начинает поднимать `Activity` или ходить в сеть, он перестаёт быть быстрым unit-тестом и превращается в интеграционный или UI-тест.

На практике вы можете вынести расчёт скидки с промокодом в чистый класс `PriceCalculator` и покрыть его unit-тестами за миллисекунды. При изменении правил скидки вы сразу видите, какой именно сценарий сломался, не собирая и не запуская приложение на устройстве.

### Unit vs Integration vs UI Tests {#unit-vs-integration-vs-ui-tests}

Unit-тест проверяет один компонент при изолированных зависимостях, интеграционный тест проверяет совместную работу нескольких модулей (например, репозитория и локального хранилища), а UI-тест проверяет реальный пользовательский поток через интерфейс на устройстве или эмуляторе.

Граница между ними определяется объёмом проверяемых связей и средой выполнения. Unit-тесты подходят для большинства правил и состояний, интеграционные — для стыковки слоёв и сериализации, а UI-тесты — для ключевых пользовательских путей вроде входа или оформления заказа.

Например, проверку парсинга ответа и маппинга в доменную модель логично сделать unit-тестом, проверку работы запроса к локальному кэшу вместе с маппером — интеграционным тестом, а нажатие кнопки «Купить» с переходом на экран подтверждения — UI-тестом.

### Аннотация @Test {#annotaciya-test}

Аннотация `@Test` отмечает метод тестового класса как отдельный тест-кейс, который тестовый раннер JUnit вызывает независимо от других методов того же класса. Каждый `@Test`-метод должен проверять один понятный сценарий и не зависеть от порядка выполнения тестов.

Применяется `@Test` к методам внутри тестовых классов в `src/test` (для локальных тестов) и в `src/androidTest` (для инструментальных тестов). В Kotlin имя функции теста можно писать в обратных кавычках, чтобы в отчёте сразу читался смысл проверяемого поведения.

Например, метод `@Test fun calculateTotalAppliesDiscountForVipUser()` проверяет ровно одно правило расчёта для VIP-пользователя. Если завтра добавится правило для промокодов, лучше написать отдельный `@Test`-метод, а не раздувать существующий.

### @Before и @After {#before-i-after}

Аннотации `@Before` и `@After` отмечают методы, которые выполняются до и после каждого `@Test`-метода в классе. Их используют для создания свежих экземпляров объектов, установки тестового диспетчера корутин и очистки ресурсов или статических подмен после теста.

Эти аннотации уместны для повторяющейся настройки окружения, общей для всех тестов класса. Не стоит прятать в `@Before` бизнес-логику конкретного сценария: тогда при чтении теста будет непонятно, какие входные данные реально участвуют в проверке.

Например, в `@Before` вы создаёте новый экземпляр `CartViewModel` с тестовым репозиторием и настраиваете `Dispatchers.setMain(testDispatcher)`, а в `@After` сбрасываете `Dispatchers.resetMain()`. Это гарантирует чистый старт каждого теста.

### Assertions {#assertions}

Assertion — это утверждение в тесте, которое сравнивает фактический результат выполнения кода с ожидаемым и роняет тест с понятной ошибкой при несовпадении. Без явного assertion тест не проверяет результат и считается неполноценным.

Assertions применяются в конце каждого теста, чтобы зафиксировать наблюдаемый выход функции или новое состояние объекта. Важно проверять значимые поля и значения, а не писать пустые проверки ради галочки.

Например, после вызова `formatPrice(1500)` вы пишете `assertEquals("1 500 ₽", result)`. Если форматирование изменится на `"1500 руб."`, тест сразу покажет расхождение между ожидаемой и фактической строкой.

### Arrange-Act-Assert {#arrange-act-assert}

Паттерн Arrange-Act-Assert задаёт единую структуру теста: сначала вы готовите данные и зависимости (Arrange), затем вызываете проверяемое действие (Act) и в конце проверяете результат (Assert). Такая структура делает тест читаемым даже спустя полгода.

Этот подход подходит для подавляющего большинства unit-тестов и помогает не смешивать подготовку с вызовом и проверками. Если блоков Act и Assert становится несколько, часто стоит разбить сценарий на два отдельных теста.

Например, в блоке Arrange вы собираете корзину с двумя товарами, в Act вызываете `checkoutUseCase.execute()`, а в Assert проверяете итоговую сумму и статус заказа.

### Проверка граничных случаев {#proverka-granichnyh-sluchaev}

Проверка граничных случаев тестирует поведение кода на крайних и пограничных значениях: пустые списки, нули, пустые строки, максимальные длины и пороговые значения условий. Именно на границах чаще всего возникают ошибки с `>=` вместо `>` или деление на ноль.

Граничные проверки нужны там, где есть диапазоны, лимиты, пагинация или валидация ввода. Ограничиться только «счастливым» примером с валидными данными недостаточно для надёжного кода.

Например, если лимит символов в комментарии равен `100`, полезно проверить строки длиной `99`, `100` и `101` символ, а также пустую строку.

### Тестирование исключений {#testirovanie-isklyucheniy}

Тестирование исключений проверяет, что код при некорректных данных или сбое зависимости выбрасывает ожидаемый тип исключения и не «проглатывает» ошибку молча. Это помогает убедиться, что контракт ошибки соблюдается.

Применяется там, где функция или конструктор по контракту сигнализируют о нарушении условий через исключение, например `IllegalArgumentException`. Если ошибка обрабатывается через `Result` или состояние UI, проверять нужно возвращённое значение или состояние, а не исключение.

Например, при передаче отрицательной цены в `Money(amount = -10)` тест проверяет, что выбрасывается `IllegalArgumentException`.

### Именование тестов {#imenovanie-testov}

Именование тестов фиксирует, какой сценарий проверяется, при каких условиях и какой ожидаемый результат должен быть. Понятное имя позволяет по списку упавших тестов быстро понять суть проблемы без открытия каждого файла.

Единый стиль именования важен во всей команде и подходит для любых unit- и интеграционных тестов. Главное правило — избегать абстрактных имён вроде `test1` или `checkLogin` без указания условия и исхода.

Например, имя `when password is shorter than 8 chars returns validation error` сразу описывает входное условие и ожидаемый итог.

### runTest и тестирование suspend-функций {#runtest-i-testirovanie-suspend-funkciy}

`runTest` из `kotlinx-coroutines-test` запускает тестовую корутину внутри `TestScope` с виртуальным временем и позволяет вызывать `suspend`-функции внутри обычного JUnit-теста. Виртуальное время ускоряет тесты с задержками (`delay`) и делает выполнение корутин предсказуемым.

`runTest` используется всякий раз, когда тестируемый код вызывает `suspend`-функции или запускает корутины. Для чисто синхронного кода без корутин оборачивать тест в `runTest` не требуется.

Например, при вызове `suspend fun fetchProfile()` внутри `runTest` вы можете проверить возвращённого пользователя и убедиться, что тест не ждёт реальные секунды задержки.

```kotlin
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test

class LoadProfileUseCaseTest {

    @Test
    fun `when repository returns user then returns mapped profile`() = runTest {
        val fakeRepo = FakeUserRepository(userName = "Anna")
        val useCase = LoadProfileUseCase(fakeRepo)

        val profile = useCase()

        assertEquals("Anna", profile.displayName)
    }
}
```

### 1.11. Базовое тестирование ViewModel {#testirovanie-viewmodel}

ViewModel обычно содержит состояние UI и вызывает use-case или репозиторий. Чтобы протестировать её, подменяем зависимость фейковым репозиторием и проверяем изменение состояния.

```kotlin
class ProfileViewModel(
    private val repo: UserRepository
) : ViewModel() {

    private val _state = MutableStateFlow<UiState>(UiState.Loading)
    val state: StateFlow<UiState> = _state.asStateFlow()

    fun load(userId: Int) = viewModelScope.launch {
        _state.value = UiState.Success(repo.getUser(userId))
    }
}

class FakeUserRepository : UserRepository {
    override suspend fun getUser(id: Int) = User(id, "Alex")
}

@Test
fun `load sets success state`() = runTest {
    val vm = ProfileViewModel(FakeUserRepository())
    vm.load(1)
    assertEquals(UiState.Success(User(1, "Alex")), vm.state.value)
}
```

Такой тест проверяет логику преобразования данных в состояние, а не Android-компоненты. Для проверки `StateFlow` используйте `runTest` и чтение `.value` после завершения корутины. Более сложные сценарии (несколько эмиссий) проверяют через Turbine.

**Типичные ошибки:**
- Тестирование реализации вместо поведения: тест ломается при рефакторинге, хотя поведение не изменилось.
- Общее изменяемое состояние между тестами — приводит к флаки-тестам.
- Запуск suspend-функции без `runTest` — не скомпилируется или зависнет.
- Путаница порядка аргументов в `assertEquals` — сообщение об ошибке будет вводить в заблуждение.

**Короткая самопроверка:**
- [ ] Могу объяснить, зачем нужны unit-тесты и чем они отличаются от UI-тестов.
- [ ] Умею писать тест с `@Test`, `@BeforeEach` и assertions.
- [ ] Понимаю структуру AAA и применяю её.
- [ ] Умею тестировать suspend-функции через `runTest`.
- [ ] Могу написать тест для ViewModel с фейковым репозиторием.

## 2. Espresso Basics {#espresso-basics}

Espresso — фреймворк для UI-тестирования Android-приложений, работающих на классических View (XML-разметка, Fragment, Activity). Он синхронизируется с главным потоком UI и автоматически ждёт завершения операций, что делает тесты стабильнее ручных кликов.

Важно: на современных проектах, использующих Jetpack Compose, Espresso применяют только к legacy-экранам на View. Для Compose-экранов используют Compose UI Test (`compose-ui-test`), где взаимодействие строится вокруг семантического дерева, а не View-иерархии. Espresso не видит Compose-компоненты, поэтому попытка применить его к Compose-экрану приведёт к падению теста с ошибкой «view not found». Если проект смешанный (View + Compose), Espresso покрывает старые экраны, а Compose Test — новые.

### 2.1. Назначение Espresso {#naznachenie-espresso}

Espresso нужен, чтобы автоматически проверять, что экран отображает нужные элементы, реагирует на действия пользователя и переходит между состояниями. Тест запускается на эмуляторе или реальном устройстве и выполняет реальные жесты.

Типичные сценарии: проверка формы логина, навигация по списку, отображение ошибки при пустом вводе. Espresso не заменяет unit-тесты: он медленный и хрупкий, поэтому им покрывают только критические пользовательские пути.

### 2.2. onView() {#onview}

Точка входа — `onView(matcher)`, которая находит View по матчеру и возвращает `ViewInteraction`. Дальнейшие действия и проверки цепляются к этому объекту.

```kotlin
import androidx.test.espresso.Espresso.onView
import androidx.test.espresso.action.ViewActions.click
import androidx.test.espresso.matcher.ViewMatchers.withId

onView(withId(R.id.loginButton)).perform(click())
```

Если матчер находит несколько View, Espresso бросает `AmbiguousViewMatcherException`. Если не находит ни одного — `NoMatchingViewException`. Это помогает быстро локализовать проблему: элемент не отображён или матчер слишком общий.

### 2.3. ViewMatchers {#viewmatchers}

Матчеры описывают, какую View ищем. Основные: `withId`, `withText`, `withHint`, `isDisplayed`, `isEnabled`, `isChecked`. Их можно комбинировать через `allOf` и `anyOf`.

```kotlin
import androidx.test.espresso.matcher.ViewMatchers.*

onView(allOf(withId(R.id.submitButton), isEnabled()))
onView(withText("Войти"))
onView(withHint("Email"))
```

Комбинирование матчеров делает поиск точным: например, кнопка с конкретным id и текстом. Избегайте матчеров только по тексту, если текст может меняться из-за локализации.

### 2.4. ViewActions {#viewactions}

Действия имитируют жесты пользователя: клик, ввод текста, прокрутка, свайп.

```kotlin
import androidx.test.espresso.action.ViewActions.*

onView(withId(R.id.emailInput)).perform(typeText("user@example.com"))
onView(withId(R.id.loginButton)).perform(click())
onView(withId(R.id.scrollView)).perform(scrollTo())
```

`typeText` вводит строку в поле ввода. `click()` выполняет клик. `closeSoftKeyboard()` закрывает клавиатуру — часто нужен после ввода, иначе следующий элемент может быть перекрыт.

### 2.5. ViewAssertions {#viewassertions}

Проверки подтверждают состояние View после действий.

```kotlin
import androidx.test.espresso.assertion.ViewAssertions.*

onView(withId(R.id.welcomeText)).check(matches(isDisplayed()))
onView(withId(R.id.errorText)).check(matches(withText("Неверный пароль")))
onView(withId(R.id.loginButton)).check(matches(isEnabled()))
```

`matches(matcher)` — основная проверка. `doesNotExist()` проверяет, что View отсутствует. Именно через assertions тест подтверждает ожидаемый результат.

### 2.6. Проверка отображения и взаимодействия {#otobrazhenie-vzaimodeystvie}

Полный сценарий: ввести данные, нажать кнопку, проверить результат.

```kotlin
@Test
fun loginShowsWelcome() {
    onView(withId(R.id.emailInput)).perform(typeText("user@example.com"), closeSoftKeyboard())
    onView(withId(R.id.passwordInput)).perform(typeText("secret"), closeSoftKeyboard())
    onView(withId(R.id.loginButton)).perform(click())

    onView(withId(R.id.welcomeText)).check(matches(isDisplayed()))
    onView(withId(R.id.welcomeText)).check(matches(withText("Добро пожаловать")))
}
```

Такой тест проверяет сквозной сценарий на экране. Он запускается на эмуляторе и зависит от разметки, поэтому при изменении id элементов тест придётся обновить.

### 2.7. Базовое тестирование RecyclerView {#recyclerview}

RecyclerView не имеет простого `onView` для элементов списка, потому что элементы создаются лениво. Используют `RecyclerViewActions` из `espresso-contrib`.

```kotlin
import androidx.test.espresso.contrib.RecyclerViewActions

onView(withId(R.id.recyclerView)).perform(
    RecyclerViewActions.actionOnItemAtPosition<MyAdapter.ViewHolder>(
        0, click()
    )
)

onView(withId(R.id.recyclerView)).check(
    matches(hasDescendant(withText("Kotlin")))
)
```

`actionOnItemAtPosition` выполняет действие на элементе с заданной позицией. `hasDescendant` проверяет, что среди потомков RecyclerView есть View с нужным текстом. Для больших списков предпочтительнее скроллить к элементу через `scrollToPosition` перед действием.

### 2.8. Idling Resources {#idling-resources}

Idling Resources сообщают Espresso, что приложение занято фоновой работой (сетевой запрос, анимация, таймер) и тест должен подождать. Без них Espresso может проверить результат до того, как данные загрузились, и тест упадёт ложно.

```kotlin
class SimpleIdlingResource : IdlingResource {
    private var callback: IdlingResource.ResourceCallback? = null
    @Volatile private var isIdle = true

    override fun getName() = "SimpleIdlingResource"
    override fun isIdleNow() = isIdle
    override fun registerIdleTransitionCallback(cb: IdlingResource.ResourceCallback) {
        callback = cb
    }

    fun setIdleState(isIdleNow: Boolean) {
        isIdle = isIdleNow
        if (isIdleNow) callback?.onTransitionToIdle()
    }
}
```

Idling resource регистрируют в тестовом коде (`androidTest`): сама реализация может жить в `debug` source set или приходить через DI, а в релизной сборке остаётся no-op. Регистрируют их через `IdlingRegistry`; готовые реализации вроде OkHttp IdlingResource подключают так же. В Compose Test вместо idling resources ждут нужное состояние через `waitUntil`.

### 2.9. Настройка проекта и запуск тестов {#nastroyka-espresso}

Espresso-тесты — инструментальные: они выполняются на эмуляторе или устройстве. Зависимости добавляют в `build.gradle.kts` модуля `app` в блоке `androidTest`.

```gradle
androidTestImplementation("androidx.test.ext:junit:1.2.1")
androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
androidTestImplementation("androidx.test.espresso:espresso-contrib:3.6.1")
```

Тестовый класс помечают аннотацией `@RunWith(AndroidJUnit4::class)` (JUnit 4) или используют JUnit 5 с плагином. Перед тестом запускают Activity через `ActivityScenario` или правило `ActivityScenarioRule`.

```kotlin
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.rules.ActivityScenarioRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class LoginScreenTest {

    @get:Rule
    val rule = ActivityScenarioRule(LoginActivity::class.java)

    @Test
    fun loginShowsWelcome() {
        // ...
    }
}
```

`ActivityScenarioRule` запускает Activity перед каждым тестом и закрывает после. Это гарантирует чистое состояние экрана. Запуск: `./gradlew connectedAndroidTest` или через панель тестов в Android Studio.

Espresso автоматически синхронизируется с главным потоком UI: перед каждым действием он ждёт, пока очередь сообщений главного потока опустеет. Именно поэтому `Thread.sleep` в Espresso-тестах обычно не нужен — и его использование считается антипаттерном, так как замедляет тесты и не гарантирует корректность.

### 2.10. Флаки-тесты и стабильность {#flaky-tests}

Флаки-тесты — тесты, которые иногда проходят, а иногда падают без изменения кода. Главные причины в Espresso: асинхронные операции без Idling Resources, зависимость от анимаций (Espresso сам их не отключает — это делают флагом `testOptions.animationsDisabled` в Gradle или вручную на тестовом устройстве), нестабильные данные (например, список, зависящий от сервера).

Рекомендации: отключайте анимации на тестовом устройстве (Настройки разработчика → Window/Transition/Animator animation scale → Off), используйте фейковые данные вместо реальных, регистрируйте Idling Resources для всех асинхронных операций, избегайте жёстких ожиданий через `Thread.sleep`.

**Типичные ошибки:**
- Применение Espresso к Compose-экранам — тест не найдёт View.
- Слишком общие матчеры, приводящие к `AmbiguousViewMatcherException`.
- Забытый `closeSoftKeyboard()` — следующий `click` попадает в клавиатуру.
- Отсутствие Idling Resources при асинхронных операциях — флаки-тесты.
- Использование `Thread.sleep` вместо Idling Resources.

**Короткая самопроверка:**
- [ ] Понимаю, когда Espresso уместен, а когда нужен Compose UI Test.
- [ ] Умею найти View через `onView` и матчеры.
- [ ] Могу выполнить действие и проверку результата.
- [ ] Знаю, зачем нужны Idling Resources.
- [ ] Могу настроить и запустить инструментальный тест.


## 3. Test Doubles и MockK Basics {#test-doubles-i-mockk}

Тестируемый класс часто зависит от других компонентов: репозитория, API, базы данных, SharedPreferences. Чтобы проверить логику изолированно, зависимости подменяют тестовыми дублёрами (test doubles). Это позволяет контролировать входы и выходы зависимостей и не тащить в тест тяжёлую инфраструктуру.

### 3.1. Назначение Test Doubles {#naznachenie-test-doubles}

Test double — объект, который подменяет реальную зависимость в тесте. Цели: изоляция (тест не зависит от сети/БД), скорость (нет реальных вызовов), детерминированность (контролируемый результат), возможность проверить взаимодействие (был ли вызван метод и с какими аргументами).

Без дублёров unit-тест превращается в интеграционный: он будет падать из-за сети, требовать эмулятор и выполняться секунды. Дублёры возвращают логику в центр внимания.

### 3.2. Fake, Stub, Mock и Spy {#fake-stub-mock-spy}

- Fake — рабочая упрощённая реализация интерфейса. Например, `FakeUserRepository`, хранящий данные в `MutableList` вместо Room. Ведёт себя как реальный объект, но без внешних зависимостей.
- Stub — объект, возвращающий заранее заданные ответы. Не проверяет вызовы, просто отвечает.
- Mock — объект с ожиданиями: тест указывает, какие методы должны быть вызваны и с какими аргументами, и проверяет это.
- Spy — обёртка вокруг реального объекта, которая записывает вызовы, но выполняет реальную логику (или частично).

Границы размыты: MockK создаёт моки, которые могут вести себя как стабы (через `every`/`returns`). Важна идея: Fake даёт реальное поведение в упрощённом виде, Mock — проверяет взаимодействие.

### 3.3. Создание mock-объектов {#sozdanie-mock}

В MockK мок создаётся функцией `mockk<T>()`. Для интерфейсов и классов.

```kotlin
import io.mockk.mockk

interface UserRepository {
    suspend fun getUser(id: Int): User
}

val repo: UserRepository = mockk()
```

По умолчанию все методы мока бросают исключение, если не настроены через `every`. Это заставляет явно задавать поведение и предотвращает случайные вызовы.

Для spy: `spyk(realObject)`. Для релаксированных моков (возвращают дефолтные значения): `mockk(relaxed = true)` — удобно для объектов с множеством методов, где важны только некоторые.

### 3.4. every и returns {#every-returns}

`every { ... } returns ...` настраивает ответ мока на вызов.

```kotlin
import io.mockk.every
import io.mockk.coEvery

// suspend-функцию настраивают через coEvery
coEvery { repo.getUser(1) } returns User(1, "Alex")

// обычную (не suspend) функцию — через every
every { formValidator.isValid("user@example.com") } returns true
```

`coEvery` используется для suspend-функций. Можно задавать ответы в зависимости от аргументов: `coEvery { repo.getUser(any()) } returns User(0, "Unknown")`. `any()`, `eq(...)`, `match { ... }` — матчеры аргументов.

Можно настраивать последовательность ответов: `returnsMany(listOf(...))` или цепочка `returns ... andThen ...`.

### 3.5. verify {#verify}

`verify` проверяет, что метод был вызван (и с какими аргументами).

```kotlin
import io.mockk.verify
import io.mockk.coVerify

// suspend-функции проверяют через coVerify
coVerify { repo.getUser(1) }        // вызвана ровно раз
coVerify(exactly = 2) { repo.getUser(1) }
verify { repo wasNot Called }       // не вызывалась вообще

// обычные (не suspend) функции — через verify
verify { formValidator.isValid("user@example.com") }
```

`verify` помещают после действия, чтобы проверить взаимодействие. Это ключевая возможность моков: убедиться, что тестируемый код действительно обращается к зависимости с правильными параметрами.

### 3.6. Совместное использование MockK и JUnit {#mockk-junit}

MockK интегрируется с JUnit через аннотации. `@MockK` создаёт мок-поле, `@InjectMockKs` внедряет моки в тестируемый объект.

```kotlin
import io.mockk.MockKAnnotations
import io.mockk.impl.annotations.InjectMockKs
import io.mockk.impl.annotations.MockK
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test

class ProfileViewModelTest {

    @MockK
    lateinit var repo: UserRepository

    @InjectMockKs
    lateinit var viewModel: ProfileViewModel

    @BeforeEach
    fun setUp() {
        MockKAnnotations.init(this)
    }

    @Test
    fun `load calls repository`() = runTest {
        coEvery { repo.getUser(1) } returns User(1, "Alex")
        viewModel.load(1)
        coVerify { repo.getUser(1) }
    }
}
```

`MockKAnnotations.init(this)` инициализирует все `@MockK`-поля. Вызывать в `@BeforeEach`, чтобы каждый тест начинался с чистых моков.

### 3.7. Проверка взаимодействия с зависимостями {#vzaimodeystvie}

Моки позволяют проверить не только результат, но и то, как тестируемый код общается с зависимостями: сколько раз вызван метод, с какими аргументами, в каком порядке.

```kotlin
@Test
fun `save user calls repository once with correct data`() = runTest {
    val service = UserService(repo)
    service.register("Alex", 25)

    coVerify(exactly = 1) { repo.save(User(name = "Alex", age = 25)) }
}
```

Такие проверки полезны для use-case и ViewModel, где важно не дублировать запросы и передавать корректные данные. Но чрезмерная проверка взаимодействий делает тесты хрупкими: они ломаются при любом изменении внутренней реализации, даже если поведение сохранилось.

### 3.8. Когда предпочтительнее Fake вместо Mock {#fake-vs-mock}

Fake предпочтительнее Mock, когда:
- Зависимость имеет состояние (коллекция, кэш, база) и тест проверяет последовательность операций.
- Тестируется сложная логика с множеством вызовов зависимостей — моки превращаются в громоздкие настройки.
- Нужно использовать зависимость в нескольких тестах — Fake переиспользуется.

Mock предпочтительнее Fake, когда:
- Нужно проверить, что метод был вызван (или не вызван) — Fake не отслеживает вызовы без дополнительного кода.
- Зависимость внешняя и сложная (сетевой клиент) — Fake пришлось бы писать самому.
- Тест проверяет один сценарий — настройка мока короче.

Практическое правило: начинайте с Fake для репозиториев и хранилищ, используйте MockK для внешних сервисов и случаев, где важна проверка вызовов. Не смешивайте оба подхода в одном тесте без необходимости.

### 3.9. Матчеры аргументов и захват значений {#matchers-slot}

MockK предоставляет матчеры для гибкой настройки и проверки: `any()`, `eq(value)`, `match { predicate }`, `or`, `and`. Для захвата переданного значения используют `slot<T>()` и функцию `capture`.

```kotlin
import io.mockk.slot
import io.mockk.capture

@Test
fun `register passes user with correct age`() = runTest {
    val slot = slot<User>()
    coEvery { repo.save(capture(slot)) } returns Unit

    service.register("Alex", 25)

    assertEquals("Alex", slot.captured.name)
    assertEquals(25, slot.captured.age)
}
```

Захват полезен, когда важно проверить не точное равенство объекта, а отдельные поля или вычисленные значения. Вместо `slot` можно использовать `verify { repo.save(match { it.age >= 18 }) }` — проверка через предикат без захвата.

### 3.10. Порядок вызовов и множественные проверки {#verify-order}

MockK умеет проверять порядок вызовов через `verifyOrder` и `verifySequence`. Это важно, когда логика требует строгой последовательности: сначала валидация, потом сохранение, потом уведомление.

```kotlin
import io.mockk.verifyOrder

verifyOrder {
    repo.validate(any())
    repo.save(any())
    notifier.notify(any())
}
```

`verifyAll` проверяет, что вызваны все перечисленные методы (порядок не важен). Для проверки, что мок больше ничего не вызывал, используют `confirmVerified(mock)` — он падает, если были непроверенные вызовы.

### 3.11. Настройка проекта {#nastroyka-mockk}

Зависимость добавляют в `build.gradle.kts`:

```gradle
testImplementation("io.mockk:mockk:1.13.12")
testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.9.0")
```

Для инструментальных тестов (androidTest) используют `mockk-android`. MockK работает с JUnit 4 и JUnit 5; с JUnit 5 достаточно обычной зависимости `mockk`.

**Типичные ошибки:**
- Мокирование всего подряд, включая простые data-классы — тесты становятся нечитаемыми.
- Отсутствие `coEvery`/`coVerify` для suspend-функций — ошибка компиляции или ложный результат.
- Проверка внутренних вызовов вместо публичного поведения — хрупкие тесты.
- Использование `relaxed = true` везде — скрывает неожиданные вызовы и маскирует баги.
- Забытый `MockKAnnotations.init(this)` в `@BeforeEach` — поля остаются неинициализированными.

**Короткая самопроверка:**
- [ ] Могу объяснить разницу между Fake, Stub, Mock и Spy.
- [ ] Умею создать мок и настроить ответ через `every`/`returns`.
- [ ] Умею проверить вызов через `verify`.
- [ ] Знаю, когда выбрать Fake, а когда Mock.
- [ ] Могу захватить аргумент через `slot` и проверить его поля.


## Итоговая самопроверка категории {#itogovaya-samoproverka}

- [ ] Умею писать unit-тесты на JUnit с assertions и AAA-структурой.
- [ ] Могу тестировать suspend-функции через `runTest`.
- [ ] Умею писать тесты для ViewModel с тестовыми дублёрами.
- [ ] Понимаю, когда применять Espresso, а когда Compose UI Test.
- [ ] Могу написать Espresso-тест для View-экрана: поиск, действие, проверка.
- [ ] Умею создавать моки в MockK и настраивать их поведение.
- [ ] Знаю разницу между Fake, Stub, Mock и Spy и выбираю подходящий инструмент.

## Источники и документация {#istochniki-i-dokumentaciya}

### Официальная документация

- [Testing fundamentals](https://developer.android.com/training/testing/fundamentals)
- [Local unit tests](https://developer.android.com/training/testing/local-tests)
- [Instrumented tests](https://developer.android.com/training/testing/instrumented-tests)
- [Espresso](https://developer.android.com/training/testing/espresso)
- [Compose testing](https://developer.android.com/jetpack/compose/testing)
- [Coroutines testing](https://developer.android.com/kotlin/coroutines/test)
- [ViewModel testing](https://developer.android.com/codelabs/basic-android-kotlin-compose-test-viewmodel)
- [JUnit 5 User Guide](https://junit.org/junit5/docs/current/user-guide/)
- [MockK documentation](https://mockk.io/)

### Статьи

- [Android testing pyramid](https://developer.android.com/training/testing/fundamentals/strategies#testing-pyramid)
- [Idling resources](https://developer.android.com/training/testing/espresso/idling-resource)
- [RecyclerView testing with Espresso](https://developer.android.com/training/testing/espresso/lists)
- [Test doubles](https://developer.android.com/training/testing/fundamentals/test-doubles)
