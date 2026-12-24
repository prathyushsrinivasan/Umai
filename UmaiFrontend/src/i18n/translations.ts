import type { PriceRange, VegetarianType } from '../types/restaurant'

export type Language = 'ja' | 'en'

export interface Translations {
  home: {
    title: string
    searchPlaceholder: string
    searchAriaLabel: string
    all: string
    categoryAll: string
    categoryAriaLabel: string
    resultsHeading: string
    searchResultsHeading: string
    browseAllCta: string
    resultsAriaLabel: string
    mapAriaLabel: string
    resetMap: string
    updating: string
    truncatedNotice: string
    noResultsFiltered: string
    noResultsInBounds: string
    noResultsSearch: string
    detailCta: string
    markerCta: string
    branches: (count: number) => string
    showMore: (remaining: number) => string
  }
  vegetarianType: Record<VegetarianType, string>
  priceRange: Record<PriceRange, string>
  rating: {
    none: string
    google: string
    reviews: (count: number) => string
  }
  states: {
    loading: string
    error: string
    retry: string
    emptyTitle: string
    emptyDescription: string
  }
  footer: {
    navLabel: string
    mapCredit: string
  }
  nav: {
    mainLabel: string
    mobileLabel: string
    map: string
    browse: string
    add: string
    login: string
    logout: string
    moderation: string
    toggleMenu: string
  }
  reviews: {
    heading: string
    count: (count: number) => string
    signInPrompt: string
    signInCta: string
    loading: string
    empty: string
    you: string
    edited: string
    more: (remaining: number) => string
    outOfFive: (rating: number) => string
    points: (rating: number) => string
    notSelected: string
    alreadyReviewed: string
    edit: string
    remove: string
    ratingLabel: string
    ratingRequired: string
    commentLabel: string
    commentPlaceholder: string
    submitting: string
    update: string
    post: string
    cancel: string
    submitFailed: string
    deleteFailed: string
  }
  auth: {
    login: string
    register: string
    loginIntro: string
    registerIntro: string
    tabsLabel: string
    username: string
    usernameHint: string
    email: string
    password: string
    passwordHint: string
    submitting: string
    createAccount: string
    networkError: string
    backHome: string
    forbiddenTitle: string
    forbiddenBody: string
  }
  submitPage: {
    title: string
    subtitle: string
    basics: string
    location: string
    details: string
    required: string
    name: string
    description: string
    descriptionHint: string
    diet: string
    categories: string
    address: string
    area: string
    areaNone: string
    latitude: string
    longitude: string
    price: string
    hours: string
    hoursPlaceholder: string
    website: string
    phone: string
    submit: string
    submitting: string
    dietRequired: string
    coordinatesInvalid: string
    checkFields: string
    failed: string
  }
  notFoundPage: {
    title: string
    cta: string
  }
  detailPage: {
    breadcrumbAriaLabel: string
    breadcrumbHome: string
    loadingLabel: string
    info: string
    tagsHeading: string
    mapHeading: string
    area: string
    address: string
    hours: string
    price: string
    phone: string
    website: string
    menuOnGoogle: string
    branchesHeading: (count: number) => string
    noContactInfo: string
    seedNotice: string
    notFoundTitle: string
    notFoundBody: string
    notFoundCta: string
  }
  languageToggle: {
    label: string
    switchToJa: string
    switchToEn: string
  }
  browsePage: {
    title: string
    subtitle: string
    backToMap: string
    searchPlaceholder: string
    searchAriaLabel: string
    dietHeading: string
    categoryHeading: string
    areaHeading: string
    priceHeading: string
    ratingHeading: string
    ratingAny: string
    ratingAtLeast: (stars: number) => string
    clearFilters: string
    filters: string
    removeFilter: (label: string) => string
    resultCount: (count: number) => string
    noResults: string
    previous: string
    next: string
    pageOf: (page: number, totalPages: number) => string
  }
}

export const translations: Record<Language, Translations> = {
  ja: {
    home: {
      title: '東京のベジ・ヴィーガン',
      searchPlaceholder: '店名・料理・エリアで探す',
      searchAriaLabel: 'キーワードで絞り込む',
      all: 'すべて',
      categoryAll: 'ジャンル',
      categoryAriaLabel: 'ジャンルで絞り込む',
      resultsHeading: 'この範囲のお店',
      searchResultsHeading: '検索結果',
      browseAllCta: 'すべて見る',
      resultsAriaLabel: '表示範囲内のお店',
      mapAriaLabel: '東京のレストラン地図',
      resetMap: '東京全体',
      updating: '更新中…',
      truncatedNotice: '一部の結果を表示しています。すべてのお店を見るか、地図を拡大してください。',
      noResultsFiltered: '条件に合うお店がありません',
      noResultsInBounds: 'この範囲にお店がありません',
      noResultsSearch: '該当するお店が見つかりません',
      detailCta: '詳細',
      markerCta: '見てみる',
      branches: (count: number) => `${count}店舗`,
      showMore: (remaining: number) => `さらに表示（残り${remaining}件）`,
    },
    vegetarianType: {
      VEGAN_ONLY: 'ヴィーガン専門',
      VEGETARIAN_ONLY: 'ベジタリアン専門',
      VEGAN_FRIENDLY: 'ヴィーガン対応',
      VEGETARIAN_FRIENDLY: 'ベジタリアン対応',
      UNKNOWN: '情報なし',
    },
    priceRange: {
      BUDGET: '〜1,000円',
      MODERATE: '1,000〜3,000円',
      EXPENSIVE: '3,000円〜',
    },
    rating: {
      none: '評価はまだありません',
      google: 'Google',
      reviews: (count: number) => `${count}件`,
    },
    states: {
      loading: '読み込み中…',
      error: 'データの取得に失敗しました。時間をおいてもう一度お試しください。',
      retry: '再読み込み',
      emptyTitle: 'お店が見つかりませんでした',
      emptyDescription: '条件を変えて、もう一度お試しください。',
    },
    footer: {
      navLabel: 'フッターナビゲーション',
      mapCredit: '地図データ © OpenStreetMap contributors',
    },
    nav: {
      mainLabel: 'メインナビゲーション',
      mobileLabel: 'モバイルナビゲーション',
      map: '地図',
      browse: 'お店一覧',
      add: 'お店を追加',
      login: 'ログイン',
      logout: 'ログアウト',
      moderation: 'モデレーション',
      toggleMenu: 'メニューを開閉',
    },
    reviews: {
      heading: 'レビュー',
      count: (count: number) => `${count}件`,
      signInPrompt: '評価や口コミを投稿するにはログインが必要です。',
      signInCta: 'ログイン / 新規登録',
      loading: 'レビューを読み込んでいます…',
      empty: 'まだレビューがありません',
      you: 'あなた',
      edited: '（編集済み）',
      more: (remaining: number) => `さらに表示（残り${remaining}件）`,
      outOfFive: (rating: number) => `5点満点中${rating}点`,
      points: (rating: number) => `${rating}点`,
      notSelected: '未選択',
      alreadyReviewed: 'このお店にはレビューを投稿済みです。',
      edit: '編集する',
      remove: '削除する',
      ratingLabel: '評価',
      ratingRequired: '評価を選択してください。',
      commentLabel: '口コミ（任意）',
      commentPlaceholder: '感想をどうぞ（任意）',
      submitting: '送信中…',
      update: '更新する',
      post: '投稿する',
      cancel: 'キャンセル',
      submitFailed: '送信に失敗しました。もう一度お試しください。',
      deleteFailed: '削除に失敗しました。',
    },
    auth: {
      login: 'ログイン',
      register: '新規登録',
      loginIntro: 'ログインして、評価や口コミを投稿しましょう。',
      registerIntro: 'アカウントを作成すると、お店の評価や登録ができます。',
      tabsLabel: 'ログインまたは新規登録',
      username: 'ユーザー名',
      usernameHint: '2〜50文字。他の利用者に表示されます。',
      email: 'メールアドレス',
      password: 'パスワード',
      passwordHint: '8文字以上で入力してください。',
      submitting: '送信中…',
      createAccount: 'アカウントを作成',
      networkError: '通信に失敗しました。時間をおいてもう一度お試しください。',
      backHome: 'ホームへ戻る',
      forbiddenTitle: '権限がありません',
      forbiddenBody: 'このページは管理者のみが利用できます。',
    },
    submitPage: {
      title: 'レストラン追加',
      subtitle: 'わかる範囲でどうぞ。',
      basics: '基本情報',
      location: '場所',
      details: '詳細情報（任意）',
      required: '必須',
      name: '店名',
      description: '説明',
      descriptionHint: 'お店の雰囲気やおすすめメニューなど（任意）',
      diet: 'ヴィーガン・ベジタリアン対応',
      categories: '料理ジャンル',
      address: '住所',
      area: 'エリア',
      areaNone: '選択しない',
      latitude: '緯度',
      longitude: '経度',
      price: '価格帯',
      hours: '営業時間',
      hoursPlaceholder: '11:00-21:00（水曜定休）',
      website: 'Webサイト',
      phone: '電話番号',
      submit: 'このお店を登録する',
      submitting: '送信中…',
      dietRequired: 'ヴィーガン・ベジタリアン対応を選択してください。',
      coordinatesInvalid: '緯度・経度を数値で入力してください。',
      checkFields: '入力内容を確認してください。',
      failed: '送信に失敗しました。時間をおいてもう一度お試しください。',
    },
    notFoundPage: {
      title: 'ページが見つかりませんでした',
      cta: 'ホームへ戻る',
    },
    detailPage: {
      breadcrumbAriaLabel: 'パンくず',
      breadcrumbHome: '地図で探す',
      loadingLabel: 'お店の情報を読み込んでいます…',
      info: '店舗情報',
      tagsHeading: 'こだわり条件',
      mapHeading: '地図',
      area: 'エリア',
      address: '住所',
      hours: '営業時間',
      price: '価格帯',
      phone: '電話番号',
      website: 'Webサイト',
      menuOnGoogle: 'メニューを見る（Googleマップ）',
      branchesHeading: (count: number) => `他の店舗（${count}）`,
      noContactInfo: '営業時間・電話番号・Webサイトの情報はまだ登録されていません。',
      seedNotice: '※ このお店は開発用のサンプルデータです。',
      notFoundTitle: 'お店が見つかりませんでした',
      notFoundBody: '削除されたか、URL が間違っている可能性があります。',
      notFoundCta: '地図で探す',
    },
    languageToggle: {
      label: '言語',
      switchToJa: '日本語に切り替える',
      switchToEn: 'Switch to English',
    },
    browsePage: {
      title: 'すべてのお店',
      subtitle: '条件を組み合わせて絞り込めます',
      backToMap: '地図に戻る',
      searchPlaceholder: '店名・料理・エリアで検索',
      searchAriaLabel: 'キーワードで検索',
      dietHeading: 'ヴィーガン・ベジタリアン区分',
      categoryHeading: 'ジャンル',
      areaHeading: 'エリア',
      priceHeading: '価格帯',
      ratingHeading: '評価',
      ratingAny: '指定なし',
      ratingAtLeast: (stars: number) => `★${stars}以上`,
      clearFilters: '絞り込みをリセット',
      filters: '絞り込み',
      removeFilter: (label: string) => `「${label}」を外す`,
      resultCount: (count: number) => `${count}件のお店`,
      noResults: '条件に合うお店が見つかりませんでした',
      previous: '前へ',
      next: '次へ',
      pageOf: (page: number, totalPages: number) => `${page} / ${totalPages} ページ`,
    },
  },
  en: {
    home: {
      title: 'Veg & vegan in Tokyo',
      searchPlaceholder: 'Search by name, cuisine, or area',
      searchAriaLabel: 'Filter by keyword',
      all: 'All',
      categoryAll: 'Cuisine',
      categoryAriaLabel: 'Filter by cuisine',
      resultsHeading: 'In view',
      searchResultsHeading: 'Results',
      browseAllCta: 'Browse all',
      resultsAriaLabel: 'Restaurants in the visible area',
      mapAriaLabel: 'Map of Tokyo restaurants',
      resetMap: 'Reset',
      updating: 'Updating…',
      truncatedNotice: 'Some matches are omitted. Browse all to see more, or zoom in on the map.',
      noResultsFiltered: 'No matches in this area',
      noResultsInBounds: 'No restaurants in this area',
      noResultsSearch: 'No matches in Tokyo',
      detailCta: 'Details',
      markerCta: 'Take a look',
      branches: (count: number) => (count === 1 ? '1 branch' : `${count} branches`),
      showMore: (remaining: number) => `Show more (${remaining} left)`,
    },
    vegetarianType: {
      VEGAN_ONLY: 'Vegan only',
      VEGETARIAN_ONLY: 'Vegetarian only',
      VEGAN_FRIENDLY: 'Vegan friendly',
      VEGETARIAN_FRIENDLY: 'Vegetarian friendly',
      UNKNOWN: 'Not specified',
    },
    priceRange: {
      BUDGET: 'Under ¥1,000',
      MODERATE: '¥1,000–3,000',
      EXPENSIVE: '¥3,000+',
    },
    rating: {
      none: 'No ratings yet',
      google: 'Google',
      reviews: (count: number) => (count === 1 ? '1 review' : `${count} reviews`),
    },
    states: {
      loading: 'Loading…',
      error: 'Something went wrong loading this. Please try again shortly.',
      retry: 'Retry',
      emptyTitle: 'No restaurants found',
      emptyDescription: 'Try adjusting your filters and searching again.',
    },
    footer: {
      navLabel: 'Footer navigation',
      mapCredit: 'Map data © OpenStreetMap contributors',
    },
    nav: {
      mainLabel: 'Main navigation',
      mobileLabel: 'Mobile navigation',
      map: 'Map',
      browse: 'All restaurants',
      add: 'Add a restaurant',
      login: 'Log in',
      logout: 'Log out',
      moderation: 'Moderation',
      toggleMenu: 'Open or close the menu',
    },
    reviews: {
      heading: 'Reviews',
      count: (count: number) => `${count}`,
      signInPrompt: 'Log in to rate this restaurant or write a review.',
      signInCta: 'Log in or sign up',
      loading: 'Loading reviews…',
      empty: 'No reviews yet',
      you: 'You',
      edited: ' (edited)',
      more: (remaining: number) => `Show more (${remaining} left)`,
      outOfFive: (rating: number) => `${rating} out of 5`,
      points: (rating: number) => (rating === 1 ? '1 star' : `${rating} stars`),
      notSelected: 'Not rated',
      alreadyReviewed: 'You have already reviewed this restaurant.',
      edit: 'Edit',
      remove: 'Delete',
      ratingLabel: 'Rating',
      ratingRequired: 'Choose a rating first.',
      commentLabel: 'Comment (optional)',
      commentPlaceholder: 'What was it like?',
      submitting: 'Sending…',
      update: 'Update review',
      post: 'Post review',
      cancel: 'Cancel',
      submitFailed: 'Your review could not be sent. Please try again.',
      deleteFailed: 'Your review could not be deleted.',
    },
    auth: {
      login: 'Log in',
      register: 'Sign up',
      loginIntro: 'Log in to rate restaurants and write reviews.',
      registerIntro: 'Create an account to rate and add restaurants.',
      tabsLabel: 'Log in or sign up',
      username: 'Username',
      usernameHint: '2–50 characters. Other people will see this.',
      email: 'Email',
      password: 'Password',
      passwordHint: 'At least 8 characters.',
      submitting: 'Sending…',
      createAccount: 'Create account',
      networkError: 'Could not connect. Please try again shortly.',
      backHome: 'Back to home',
      forbiddenTitle: 'You don’t have access',
      forbiddenBody: 'Only administrators can use this page.',
    },
    submitPage: {
      title: 'Add a restaurant',
      subtitle: 'Fill in whatever you know.',
      basics: 'The basics',
      location: 'Location',
      details: 'Details (optional)',
      required: 'Required',
      name: 'Name',
      description: 'Description',
      descriptionHint: 'The atmosphere, favourite dishes, and so on (optional)',
      diet: 'Vegan / vegetarian options',
      categories: 'Cuisine',
      address: 'Address',
      area: 'Area',
      areaNone: 'None',
      latitude: 'Latitude',
      longitude: 'Longitude',
      price: 'Price range',
      hours: 'Opening hours',
      hoursPlaceholder: '11:00-21:00 (closed Wednesdays)',
      website: 'Website',
      phone: 'Phone',
      submit: 'Add this restaurant',
      submitting: 'Sending…',
      dietRequired: 'Choose the vegan / vegetarian options.',
      coordinatesInvalid: 'Enter latitude and longitude as numbers.',
      checkFields: 'Please check the highlighted fields.',
      failed: 'This could not be sent. Please try again shortly.',
    },
    notFoundPage: {
      title: 'Page not found',
      cta: 'Back to home',
    },
    detailPage: {
      breadcrumbAriaLabel: 'Breadcrumb',
      breadcrumbHome: 'Browse the map',
      loadingLabel: 'Loading restaurant details…',
      info: 'Restaurant info',
      tagsHeading: 'Highlights',
      mapHeading: 'Map',
      area: 'Area',
      address: 'Address',
      hours: 'Hours',
      price: 'Price range',
      phone: 'Phone',
      website: 'Website',
      menuOnGoogle: 'See the menu on Google Maps',
      branchesHeading: (count: number) => (count === 1 ? 'Another branch' : `Other branches (${count})`),
      noContactInfo: 'Hours, phone, and website haven’t been added yet.',
      seedNotice: '※ This restaurant is development sample data.',
      notFoundTitle: 'Restaurant not found',
      notFoundBody: 'It may have been removed, or the link may be incorrect.',
      notFoundCta: 'Browse the map',
    },
    languageToggle: {
      label: 'Language',
      switchToJa: '日本語に切り替える',
      switchToEn: 'Switch to English',
    },
    browsePage: {
      title: 'All restaurants',
      subtitle: 'Combine filters to narrow things down',
      backToMap: 'Back to map',
      searchPlaceholder: 'Search by name, cuisine, or area',
      searchAriaLabel: 'Search by keyword',
      dietHeading: 'Vegan / vegetarian',
      categoryHeading: 'Cuisine',
      areaHeading: 'Area',
      priceHeading: 'Price range',
      ratingHeading: 'Rating',
      ratingAny: 'Any',
      ratingAtLeast: (stars: number) => `${stars}+ stars`,
      clearFilters: 'Clear filters',
      filters: 'Filters',
      removeFilter: (label: string) => `Remove ${label}`,
      resultCount: (count: number) => (count === 1 ? '1 restaurant' : `${count} restaurants`),
      noResults: 'No restaurants match your filters',
      previous: 'Previous',
      next: 'Next',
      pageOf: (page: number, totalPages: number) => `Page ${page} of ${totalPages}`,
    },
  },
}
