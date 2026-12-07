/**
 * VectorSticker Design System docs — shared header + sidebar.
 * Single source of truth for the nav list so adding a page later is a
 * one-line edit here, not a find-and-replace across every HTML file.
 */
(function () {
  const NAV = [
    {
      group: 'Foundations',
      items: [
        { id: 'colors', label: 'Colors', href: '/foundations/colors.html', icon: 'palette' },
        { id: 'typography', label: 'Typography', href: '/foundations/typography.html', icon: 'type' },
        { id: 'spacing-radius', label: 'Spacing & Radius', href: '/foundations/spacing-radius.html', icon: 'panels-top-left' },
        { id: 'shadow', label: 'Shadow', href: '/foundations/shadow.html', icon: 'layers' },
        { id: 'iconography', label: 'Iconography', href: '/foundations/iconography.html', icon: 'shapes' },
        { id: 'dashboard-theme', label: 'Dashboard Theme', href: '/foundations/dashboard-theme.html', icon: 'palette' },
      ],
    },
    {
      group: 'Components',
      // Sub-sections (Master KMO, 2026-11-28: the list was 38 links long). Only the section holding the current page is open.
      sections: [
        {
          name: 'General',
          items: [
            { id: 'button', label: 'Button', href: '/components/button.html', icon: 'square-mouse-pointer' },
            { id: 'badge', label: 'Badge', href: '/components/badge.html', icon: 'tag' },
            { id: 'avatar', label: 'Avatar', href: '/components/avatar.html', icon: 'circle-user' },
            { id: 'rating', label: 'Rating', href: '/components/rating.html', icon: 'star' },
            { id: 'rank-pill', label: 'Rank Pill', href: '/components/rank-pill.html', icon: 'tag' },
          ],
        },
        {
          name: 'Info Display',
          items: [
            { id: 'alert', label: 'Alert', href: '/components/alert.html', icon: 'triangle-alert' },
            { id: 'toast', label: 'Toast', href: '/components/toast.html', icon: 'bell' },
            { id: 'tooltip', label: 'Tooltip', href: '/components/tooltip.html', icon: 'message-square' },
            { id: 'empty-state', label: 'Empty State', href: '/components/empty-state.html', icon: 'inbox' },
          ],
        },
        {
          name: 'Cards',
          items: [
            { id: 'card', label: 'Card', href: '/components/card.html', icon: 'layout-panel-top' },
            { id: 'summary-card-carousel', label: 'Summary Card Carousel', href: '/components/summary-card-carousel.html', icon: 'layout-panel-top' },
            { id: 'item-card', label: 'Item Card', href: '/components/item-card.html', icon: 'layout-panel-top' },
          ],
        },
        {
          name: 'Data Display',
          items: [
            { id: 'table', label: 'Table', href: '/components/table.html', icon: 'table-2' },
            { id: 'breakdown-list', label: 'Breakdown List', href: '/components/breakdown-list.html', icon: 'table-2' },
            { id: 'meter', label: 'Meter', href: '/components/meter.html', icon: 'chart-column' },
          ],
        },
        {
          name: 'Charts',
          items: [
            { id: 'line-chart', label: 'Line Chart', href: '/components/line-chart.html', icon: 'chart-line' },
            { id: 'bar-chart', label: 'Bar Chart', href: '/components/bar-chart.html', icon: 'align-end-horizontal' },
            { id: 'ranked-bar-chart', label: 'Ranked Bar Chart', href: '/components/ranked-bar-chart.html', icon: 'align-end-horizontal' },
            { id: 'time-series-line-chart', label: 'Time Series Line Chart', href: '/components/time-series-line-chart.html', icon: 'chart-line' },
            { id: 'donut-chart', label: 'Donut Chart', href: '/components/donut-chart.html', icon: 'chart-pie' },
            { id: 'gauge-chart', label: 'Gauge Chart', href: '/components/gauge-chart.html', icon: 'gauge' },
            { id: 'waffle-chart', label: 'Waffle Chart', href: '/components/waffle-chart.html', icon: 'grid-3x3' },
            { id: 'chevron-steps', label: 'Chevron Steps', href: '/components/chevron-steps.html', icon: 'chevrons-right' },
            { id: 'lollipop-chart', label: 'Lollipop Chart', href: '/components/lollipop-chart.html', icon: 'lollipop' },
            { id: 'category-area-chart', label: 'Category Area Chart', href: '/components/category-area-chart.html', icon: 'area-chart' },
            { id: 'category-column-chart', label: 'Category Column Chart', href: '/components/category-column-chart.html', icon: 'chart-column' },
            { id: 'rings-chart', label: 'Rings Chart', href: '/components/rings-chart.html', icon: 'rings' },
            { id: 'stacked-bar', label: 'Stacked Bar', href: '/components/stacked-bar.html', icon: 'align-end-horizontal' },
            { id: 'stacked-bar-rows', label: 'Stacked Bar Rows', href: '/components/stacked-bar-rows.html', icon: 'align-end-horizontal' },
            { id: 'weekly-column-chart', label: 'Weekly Column Chart', href: '/components/weekly-column-chart.html', icon: 'chart-column' },
            { id: 'weekly-line-chart', label: 'Weekly Line Chart', href: '/components/weekly-line-chart.html', icon: 'area-chart' },
          ],
        },
        {
          name: 'Navigation',
          items: [
            { id: 'navigation', label: 'Navigation', href: '/components/navigation.html', icon: 'chevrons-right' },
            { id: 'breadcrumb', label: 'Breadcrumb', href: '/components/breadcrumb.html', icon: 'chevrons-right' },
            { id: 'tabs', label: 'Tabs', href: '/components/tabs.html', icon: 'panel-top' },
            { id: 'pagination', label: 'Pagination', href: '/components/pagination.html', icon: 'ellipsis' },
            { id: 'mobile-page-header', label: 'Mobile Page Header', href: '/components/mobile-page-header.html', icon: 'panel-top' },
            { id: 'mobile-tab-bar', label: 'Mobile Tab Bar', href: '/components/mobile-tab-bar.html', icon: 'panel-top' },
            { id: 'list-row', label: 'List Row', href: '/components/list-row.html', icon: 'chevrons-right' },
            { id: 'choice-chips', label: 'Choice Chips', href: '/components/choice-chips.html', icon: 'chevrons-right' },
            { id: 'stat-grid', label: 'Stat Grid', href: '/components/stat-grid.html', icon: 'chevrons-right' },
            { id: 'disclosure', label: 'Disclosure', href: '/components/disclosure.html', icon: 'square-chevron-down' },
          ],
        },
        {
          name: 'Filters & Dates',
          items: [
            { id: 'filter-bar', label: 'Filter Bar', href: '/components/filter-bar.html', icon: 'filter' },
            { id: 'date-range-selector', label: 'Date Range Selector', href: '/components/date-range-selector.html', icon: 'calendar' },
            { id: 'range-calendar', label: 'Range Calendar', href: '/components/range-calendar.html', icon: 'calendar' },
          ],
        },
        {
          name: 'Overlays',
          items: [
            { id: 'modal', label: 'Modal', href: '/components/modal.html', icon: 'app-window' },
            { id: 'drawer', label: 'Drawer', href: '/components/drawer.html', icon: 'panel-right' },
            { id: 'popover', label: 'Popover', href: '/components/popover.html', icon: 'app-window' },
          ],
        },
        {
          name: 'Forms',
          items: [
            { id: 'form-elements', label: 'All Form Elements', href: '/components/form-elements.html', icon: 'panels-top-left' },
            { id: 'text-input', label: 'Text Input', href: '/components/text-input.html', icon: 'text-cursor-input' },
            { id: 'textarea', label: 'Textarea', href: '/components/textarea.html', icon: 'square-pen' },
            { id: 'select', label: 'Select', href: '/components/select.html', icon: 'square-chevron-down' },
            { id: 'checkbox', label: 'Checkbox', href: '/components/checkbox.html', icon: 'square-check' },
            { id: 'radio', label: 'Radio', href: '/components/radio.html', icon: 'circle-dot' },
            { id: 'switch', label: 'Switch', href: '/components/switch.html', icon: 'toggle-right' },
            { id: 'search-input', label: 'Search Input', href: '/components/search-input.html', icon: 'search' },
            { id: 'file-input', label: 'File Input', href: '/components/file-input.html', icon: 'upload' },
            { id: 'input-group', label: 'Input Group', href: '/components/input-group.html', icon: 'group' },
          ],
        },
      ],
    },
    {
      // Every animation and effect lives here, not under Components (Master KMO, 2026-11-26).
      group: 'Animation & Effects',
      items: [
        { id: 'reveal', label: 'Reveal', href: '/animation/reveal.html', icon: 'layers' },
        { id: 'rewind-reveal', label: 'Rewind Reveal', href: '/animation/rewind-reveal.html', icon: 'calendar' },
        { id: 'cascade', label: 'Cascade', href: '/animation/cascade.html', icon: 'layout-panel-top' },
        { id: 'text-effects', label: 'Text Effects', href: '/animation/text-effects.html', icon: 'type' },
        { id: 'live-dot', label: 'Live Dot', href: '/animation/live-dot.html', icon: 'circle-dot' },
      ],
    },
  ];

  // Lucide icons (ISC license), lucide-static@0.546.0 — same version as react/.
  const ICONS = {
    'rocket': '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /> <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /> <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" /> <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />',
    'palette': '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" /> <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /> <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /> <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /> <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />',
    'type': '<path d="M12 4v16" /> <path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" /> <path d="M9 20h6" />',
    'panels-top-left': '<rect width="18" height="18" x="3" y="3" rx="2" /> <path d="M3 9h18" /> <path d="M9 21V9" />',
    'layers': '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /> <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /> <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />',
    'shapes': '<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z" /> <rect x="3" y="14" width="7" height="7" rx="1" /> <circle cx="17.5" cy="17.5" r="3.5" />',
    'square-mouse-pointer': '<path d="M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z" /> <path d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" />',
    'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" />',
    'star': '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />',
    'circle-user': '<circle cx="12" cy="12" r="10" /> <circle cx="12" cy="10" r="3" /> <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />',
    'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /> <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />',
    'tag': '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /> <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />',
    'layout-panel-top': '<rect width="18" height="7" x="3" y="3" rx="1" /> <rect width="7" height="7" x="3" y="14" rx="1" /> <rect width="7" height="7" x="14" y="14" rx="1" />',
    'table-2': '<path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18" />',
    'panel-right': '<rect width="18" height="18" x="3" y="3" rx="2" /> <path d="M15 3v18" />',
    'align-end-horizontal': '<rect width="6" height="16" x="4" y="2" rx="2" /> <rect width="6" height="9" x="14" y="9" rx="2" /> <path d="M22 22H2" />',
    'chart-pie': '<path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z" /> <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />',
    'area-chart': '<path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="M7 11.207a.5.5 0 0 1 .146-.353l2-2a.5.5 0 0 1 .708 0l3.292 3.292a.5.5 0 0 0 .708 0l4.292-4.292a.5.5 0 0 1 .854.353V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z" />',
    rings: '<circle cx="12" cy="12" r="9" /> <circle cx="12" cy="12" r="5" />',
    lollipop: '<circle cx="16" cy="6" r="3" /> <path d="M4 6h9" /> <circle cx="11" cy="18" r="3" /> <path d="M4 18h4" /> <path d="M4 3v18" />',
    'grid-3x3': '<rect width="18" height="18" x="3" y="3" rx="2" /> <path d="M3 9h18" /> <path d="M3 15h18" /> <path d="M9 3v18" /> <path d="M15 3v18" />',
    gauge: '<path d="m12 14 4-4" /> <path d="M3.34 19a10 10 0 1 1 17.32 0" />',
    'chart-line': '<path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="m19 9-5 5-4-4-3 3" />',
    'chart-column': '<path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="M18 17V9" /> <path d="M13 17V5" /> <path d="M8 17v-3" />',
    'chevrons-right': '<path d="m6 17 5-5-5-5" /> <path d="m13 17 5-5-5-5" />',
    'ellipsis': '<circle cx="12" cy="12" r="1" /> <circle cx="19" cy="12" r="1" /> <circle cx="5" cy="12" r="1" />',
    'panel-top': '<rect width="18" height="18" x="3" y="3" rx="2" /> <path d="M3 9h18" />',
    'calendar': '<path d="M8 2v4" /> <path d="M16 2v4" /> <rect width="18" height="18" x="3" y="4" rx="2" /> <path d="M3 10h18" />',
    'filter': '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z" />',
    'app-window': '<rect x="2" y="4" width="20" height="16" rx="2" /> <path d="M10 4v4" /> <path d="M2 8h20" /> <path d="M6 4v4" />',
    'message-square': '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />',
    'bell': '<path d="M10.268 21a2 2 0 0 0 3.464 0" /> <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />',
    'text-cursor-input': '<path d="M12 20h-1a2 2 0 0 1-2-2 2 2 0 0 1-2 2H6" /> <path d="M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7" /> <path d="M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1" /> <path d="M6 4h1a2 2 0 0 1 2 2 2 2 0 0 1 2-2h1" /> <path d="M9 6v12" />',
    'square-pen': '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /> <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />',
    'square-chevron-down': '<rect width="18" height="18" x="3" y="3" rx="2" /> <path d="m16 10-4 4-4-4" />',
    'square-check': '<rect width="18" height="18" x="3" y="3" rx="2" /> <path d="m9 12 2 2 4-4" />',
    'circle-dot': '<circle cx="12" cy="12" r="10" /> <circle cx="12" cy="12" r="1" />',
    'toggle-right': '<circle cx="15" cy="12" r="3" /> <rect width="20" height="14" x="2" y="5" rx="7" />',
    'search': '<path d="m21 21-4.34-4.34" /> <circle cx="11" cy="11" r="8" />',
    'upload': '<path d="M12 3v12" /> <path d="m17 8-5-5-5 5" /> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />',
    'group': '<path d="M3 7V5c0-1.1.9-2 2-2h2" /> <path d="M17 3h2c1.1 0 2 .9 2 2v2" /> <path d="M21 17v2c0 1.1-.9 2-2 2h-2" /> <path d="M7 21H5c-1.1 0-2-.9-2-2v-2" /> <rect width="7" height="5" x="7" y="7" rx="1" /> <rect width="7" height="5" x="10" y="12" rx="1" />',
    'chevron-right': '<path d="m9 18 6-6-6-6" />',
    'github': '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /> <path d="M9 18c-4.51 2-5-2-7-2" />',
  };

  function icon(name) {
    const body = ICONS[name];
    if (!body) return '';
    return `<svg class="vs-docs-sidebar-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  // Collapsible groups (Foundations, Components, Animation & Effects), one open at a time (opening one closes the other; the open one can also be closed).
  // Default open: the group holding the current page, otherwise Components.
  function renderSidebar() {
    const mount = document.getElementById('vs-docs-sidebar-mount');
    if (!mount) return;
    const active = document.body.dataset.page;
    const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const itemsOf = (group) => group.items || group.sections.flatMap((section) => section.items);
    const holder = NAV.find((group) => itemsOf(group).some((item) => item.id === active));
    const openSlug = slug((holder || NAV.find((group) => group.group === 'Components') || NAV[0]).group);
    const linkHtml = (item) => {
      const isActive = item.id === active;
      return `<a href="${item.href}" class="${isActive ? 'is-active' : ''}"${isActive ? ' aria-current="page"' : ''}>${icon(item.icon)}<span>${item.label}</span></a>`;
    };
    const groups = NAV.map((group) => {
      const key = slug(group.group);
      const isOpen = key === openSlug;
      let links;
      if (group.sections) {
        // Sub-sections: the one holding the current page is open, otherwise the first one.
        const openIndex = Math.max(0, group.sections.findIndex((section) => section.items.some((item) => item.id === active)));
        links = group.sections
          .map((section, i) => {
            const subKey = `${key}-${slug(section.name)}`;
            const subOpen = i === openIndex;
            return `<div class="vs-docs-sidebar-sub${subOpen ? ' is-open' : ''}" data-default-open="${subOpen}">
              <button type="button" class="vs-docs-sidebar-sub-toggle" id="vs-docs-toggle-${subKey}" aria-expanded="${subOpen}" aria-controls="vs-docs-group-${subKey}"><span>${section.name}</span><span class="vs-docs-sidebar-sub-count">${section.items.length}</span>${icon('chevron-right')}</button>
              <div class="vs-docs-sidebar-sub-links" id="vs-docs-group-${subKey}" role="group" aria-labelledby="vs-docs-toggle-${subKey}"${subOpen ? '' : ' hidden'}>${section.items.map(linkHtml).join('')}</div>
            </div>`;
          })
          .join('');
      } else {
        links = group.items.map(linkHtml).join('');
      }
      return `<div class="vs-docs-sidebar-group${isOpen ? ' is-open' : ''}">
        <button type="button" class="vs-docs-sidebar-group-toggle" id="vs-docs-toggle-${key}" aria-expanded="${isOpen}" aria-controls="vs-docs-group-${key}"><span>${group.group}</span>${icon('chevron-right')}</button>
        <div class="vs-docs-sidebar-group-links" id="vs-docs-group-${key}" role="group" aria-labelledby="vs-docs-toggle-${key}"${isOpen ? '' : ' hidden'}>${links}</div>
      </div>`;
    }).join('');
    mount.innerHTML = `
      <aside class="vs-docs-sidebar">
        <a class="vs-docs-sidebar-brand" href="/" aria-label="VectorSticker Design System — home">
          <img src="/assets/logo.png" alt="VectorSticker Design System" width="180" height="86">
        </a>
        <nav class="vs-docs-sidebar-nav" aria-label="Design system pages">${groups}</nav>
        <div class="vs-docs-sidebar-footer">
          <a href="https://github.com/kyawmoo/vs-designsystem" target="_blank" rel="noopener">${icon('github')}<span>GitHub</span></a>
        </div>
      </aside>`;

    keepSidebarPlace(mount);

    mount.querySelectorAll('.vs-docs-sidebar-group-toggle').forEach((toggle) => {
      toggle.addEventListener('click', () => {
        const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
        mount.querySelectorAll('.vs-docs-sidebar-group').forEach((group) => {
          const t = group.querySelector('.vs-docs-sidebar-group-toggle');
          const panel = group.querySelector('.vs-docs-sidebar-group-links');
          const open = t === toggle && !wasOpen;
          t.setAttribute('aria-expanded', String(open));
          panel.hidden = !open;
          group.classList.toggle('is-open', open);
        });
      });
    });

    // Sub-sections inside a group: one open at a time, like the groups (the open one can also be closed).
    mount.querySelectorAll('.vs-docs-sidebar-sub-toggle').forEach((toggle) => {
      toggle.addEventListener('click', () => {
        const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
        toggle.closest('.vs-docs-sidebar-group').querySelectorAll('.vs-docs-sidebar-sub').forEach((sub) => {
          setSubOpen(sub, sub.querySelector('.vs-docs-sidebar-sub-toggle') === toggle && !wasOpen);
        });
      });
    });
  }

  function setSubOpen(sub, open) {
    sub.classList.toggle('is-open', open);
    sub.querySelector('.vs-docs-sidebar-sub-toggle').setAttribute('aria-expanded', String(open));
    sub.querySelector('.vs-docs-sidebar-sub-links').hidden = !open;
  }

  // The menu keeps its place across page loads (Master KMO, 2026-11-28: "only the right side refreshes, not the left
  // menu"). Every page is its own HTML file, so the menu is drawn again on each load; its scroll position is saved when a
  // menu link is clicked (and when the page is left) and put back before the first paint. With no saved position (a page
  // opened directly) or when the current page's link would be out of view, the link is scrolled into the middle.
  const PLACE_KEY = 'vs-docs-sidebar-scroll';
  function keepSidebarPlace(mount) {
    const nav = mount.querySelector('.vs-docs-sidebar-nav');
    if (!nav) return;
    const save = () => {
      try {
        sessionStorage.setItem(PLACE_KEY, String(Math.round(nav.scrollTop)));
      } catch (e) {
        /* storage blocked (private mode): the menu falls back to showing the current link */
      }
    };
    let saved = null;
    try {
      saved = sessionStorage.getItem(PLACE_KEY);
    } catch (e) {
      saved = null;
    }
    const top = saved === null ? NaN : Number(saved);
    if (Number.isFinite(top) && top >= 0) nav.scrollTop = top;
    const link = nav.querySelector('a.is-active');
    if (link) {
      const navBox = nav.getBoundingClientRect();
      const linkBox = link.getBoundingClientRect();
      if (linkBox.top < navBox.top || linkBox.bottom > navBox.bottom) {
        nav.scrollTop += linkBox.top - navBox.top - (navBox.height - linkBox.height) / 2;
      }
    }
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a[href]')) save();
    });
    window.addEventListener('pagehide', save);
  }

  // Page chrome (Master KMO, 2026-11-26): a top bar (breadcrumb, search, menu button on phones) and a "Code" drawer.
  // The code blocks and the lede of the page are moved into the drawer, so the page itself shows the design first.
  // Without the script the page keeps everything where it is (the stylesheet hides nothing until `vs-docs-js` is set).
  function enhance() {
    const main = document.querySelector('.vs-docs-main');
    if (!main) return;
    const root = document.documentElement;
    root.classList.add('vs-docs-js');
    const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>';

    // Top bar: breadcrumb from the eyebrow ("Components // Badge"), search over the menu, menu button on phones.
    const eyebrow = main.querySelector('.vs-docs-hero-eyebrow');
    const crumbText = eyebrow
      ? Array.from(eyebrow.childNodes)
          .filter((n) => n.nodeType === 3 || n.tagName === 'STRONG')
          .map((n) => n.textContent)
          .join(' ')
          .replace(/\s*\/\/\s*/g, ' / ')
          .replace(/\s+/g, ' ')
          .trim()
      : '';
    const parts = crumbText ? crumbText.split(' / ') : [];
    const last = parts.pop();
    const crumbHtml = parts.map((s) => s + ' / ').join('') + (last ? `<strong>${last}</strong>` : '');
    const bar = document.createElement('div');
    bar.className = 'vs-docs-topbar';
    bar.innerHTML = `<button type="button" class="vs-docs-menu-btn" aria-label="Menu"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
      <div class="vs-docs-crumb">${crumbHtml}</div>
      <input class="vs-docs-search" type="search" placeholder="Search" aria-label="Search the menu">`;
    main.insertBefore(bar, main.firstChild);
    bar.querySelector('.vs-docs-menu-btn').addEventListener('click', () => root.classList.toggle('vs-docs-menu-open'));
    document.addEventListener('click', (e) => {
      if (root.classList.contains('vs-docs-menu-open') && !e.target.closest('.vs-docs-sidebar') && !e.target.closest('.vs-docs-menu-btn')) root.classList.remove('vs-docs-menu-open');
    });
    bar.querySelector('.vs-docs-search').addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('.vs-docs-sidebar-group').forEach((group) => {
        let any = false;
        group.querySelectorAll('.vs-docs-sidebar-group-links a').forEach((a) => {
          const hit = !q || a.textContent.toLowerCase().includes(q);
          a.hidden = !hit;
          if (hit) any = true;
        });
        group.hidden = !any;
        if (q) {
          group.classList.toggle('is-open', any);
          group.querySelector('.vs-docs-sidebar-group-toggle').setAttribute('aria-expanded', String(any));
          group.querySelector('.vs-docs-sidebar-group-links').hidden = !any;
        }
        // Sub-sections: while searching, show only those with a match, opened; with the box empty, back to the default.
        group.querySelectorAll('.vs-docs-sidebar-sub').forEach((sub) => {
          const subHit = Array.from(sub.querySelectorAll('a')).some((a) => !a.hidden);
          sub.hidden = !subHit;
          setSubOpen(sub, q ? subHit : sub.dataset.defaultOpen === 'true');
        });
      });
    });

    // Pages written in the old way (a long run of headings, paragraphs, tables and demos) are tidied here, so the whole site
    // follows the new layout without editing every page: the demos stay in the page; the text, lists, notes, spec tables and
    // code of each section move to the drawer under that section's title. A page that already uses <section> is left alone.
    const content = main.querySelector('.vs-docs-content');
    if (content && !content.querySelector(':scope > section')) {
      const interactive = 'button, input, select, textarea, svg, img, canvas, iframe, [class^="demo-"]:not(.demo-scroll)';
      const isSpecTable = (el) => {
        const table = el.tagName === 'TABLE' ? el : (el.classList.contains('demo-scroll') ? el.querySelector(':scope > table') : null);
        return !!table && !table.classList.contains('vs-docs-state-table') && !table.querySelector(interactive);
      };
      const isText = (el) => ['P', 'UL', 'OL'].includes(el.tagName) || el.classList.contains('vs-docs-callout') || isSpecTable(el);
      let title = 'Notes';
      let wrapper = null;
      // Sections that are all reference (props, measurements, tokens, usage) go to the drawer whole, demos included.
      const referenceTitle = /^(props|measurement|anatomy|redline|spec|token|design token|accessib|keyboard|usage\s*[—-]|rollout|api|blade|governance)/i;
      let reference = false;
      const send = (el, label) => {
        if (!wrapper) {
          wrapper = document.createElement('div');
          wrapper.setAttribute('data-vs-drawer', label || title);
          el.before(wrapper);
        }
        wrapper.appendChild(el);
      };
      Array.from(content.children).forEach((el) => {
        const isHead = el.classList.contains('vs-docs-section-head');
        if (isHead || el.tagName === 'H2') {
          const h2 = el.tagName === 'H2' ? el : el.querySelector('h2');
          title = h2 ? h2.textContent.trim() : title;
          reference = referenceTitle.test(title);
          wrapper = null;
          if (isHead) {
            const desc = el.querySelector('.vs-docs-section-desc');
            const short = false; // every section note goes to the drawer; a short line under a title is added by hand (.vs-docs-lead) only where it is needed
            if (h2) { if (el.id && !h2.id) h2.id = el.id; el.before(h2); }
            if (short) {
              const lead = document.createElement('p');
              lead.className = 'vs-docs-lead';
              lead.textContent = desc.textContent.trim();
              (h2 || el).after(lead);
            } else if (desc) {
              const note = document.createElement('p');
              note.innerHTML = desc.innerHTML;
              el.before(note);
              send(note);
              wrapper = null;
            }
            el.remove();
          }
          return;
        }
        if (el.classList.contains('vs-docs-code-block')) return;
        if (isText(el) || reference) send(el);
      });
      // Two or more sections in a row that each hold just one demo box become one grid of titled cards (the section title is the
      // card title). A lone such section stays a title with its box.
      const boxOf = (h2) => {
        let n = h2.nextElementSibling;
        let box = null;
        while (n && n.tagName !== 'H2') {
          if (n.hasAttribute('data-vs-drawer') || n.hidden || n.classList.contains('vs-docs-lead')) { n = n.nextElementSibling; continue; }
          if (box || !(n.matches && n.matches('.vs-docs-preview'))) return null;
          box = n;
          n = n.nextElementSibling;
        }
        return box;
      };
      let cardRun = [];
      const flushCards = () => {
        if (cardRun.length >= 2) {
          const grid = document.createElement('div');
          grid.className = 'vs-docs-cards';
          cardRun[0].h2.before(grid);
          cardRun.forEach(({ h2, box }) => {
            const card = document.createElement('article');
            card.className = 'vs-docs-card';
            if (h2.id) card.id = h2.id;
            const title = document.createElement('h3');
            title.textContent = h2.textContent.trim();
            card.append(title, box);
            grid.appendChild(card);
            let n = h2.nextElementSibling;
            while (n && n.classList.contains('vs-docs-lead')) { const x = n; n = n.nextElementSibling; x.remove(); }
            h2.remove();
          });
        }
        cardRun = [];
      };
      Array.from(content.querySelectorAll(':scope > h2')).forEach((h2) => {
        const box = boxOf(h2);
        if (box) cardRun.push({ h2, box });
        else flushCards();
      });
      flushCards();
      // Two or more demo boxes in a row become equal cards side by side (a lone one stays full width). Demos that already sit in a
      // grid of their own, and tables, are left as they are.
      const groupable = (el) => el.matches && el.matches('.vs-docs-preview, .demo-browser, .demo-redline');
      const rendered = (el) => !el.hasAttribute('data-vs-drawer') && !el.hidden;
      let run = [];
      const flush = () => {
        if (run.length >= 2) {
          const grid = document.createElement('div');
          grid.className = 'vs-docs-cards is-wide';
          run[0].before(grid);
          run.forEach((el) => grid.appendChild(el));
        }
        run = [];
      };
      Array.from(content.children).forEach((el) => {
        if (!rendered(el)) return;
        if (groupable(el)) run.push(el);
        else flush();
      });
      flush();
      // Every section still left (a title with several demos under it) becomes one titled card holding those demos, so the whole
      // page reads as cards. The title is the card title (small); the section id moves to the card.
      Array.from(content.querySelectorAll(':scope > h2')).forEach((h2) => {
        const items = [];
        let codeWrap = null;
        let n = h2.nextElementSibling;
        while (n && n.tagName !== 'H2' && !n.classList.contains('vs-docs-cards') && !n.classList.contains('vs-docs-card')) {
          const x = n;
          n = n.nextElementSibling;
          if (x.hasAttribute('data-vs-drawer') || x.hidden) continue;
          if (x.classList.contains('vs-docs-lead')) { x.remove(); continue; }
          if (x.classList.contains('vs-docs-code-block')) {
            // code goes to the drawer under this heading's title, so the title must travel with it
            if (!codeWrap) {
              codeWrap = document.createElement('div');
              codeWrap.setAttribute('data-vs-drawer', h2.textContent.trim());
              x.before(codeWrap);
            }
            codeWrap.appendChild(x);
            continue;
          }
          items.push(x);
        }
        if (!items.length) {
          // nothing visual under this title: the title goes, its address stays
          if (h2.id) {
            const anchor = document.createElement('div');
            anchor.id = h2.id;
            anchor.hidden = true;
            h2.replaceWith(anchor);
          } else {
            h2.remove();
          }
          return;
        }
        const card = document.createElement('article');
        card.className = 'vs-docs-card';
        if (h2.id) card.id = h2.id;
        const title = document.createElement('h3');
        title.textContent = h2.textContent.trim();
        card.appendChild(title);
        h2.before(card);
        items.forEach((x) => card.appendChild(x));
        h2.remove();
      });
      // A heading left with nothing under it (its content went to the drawer) is dropped.
      Array.from(content.querySelectorAll(':scope > h2')).forEach((h2) => {
        let n = h2.nextElementSibling;
        while (n && (n.classList.contains('vs-docs-lead') || n.hasAttribute('data-vs-drawer') || n.classList.contains('vs-docs-code-block'))) n = n.nextElementSibling;
        if (!n || n.tagName === 'H2') {
          while (h2.nextElementSibling && h2.nextElementSibling.classList.contains('vs-docs-lead')) h2.nextElementSibling.remove();
          // The title goes, its address stays: a link or a test that looks for the id still finds it.
          if (h2.id) {
            const anchor = document.createElement('div');
            anchor.id = h2.id;
            anchor.hidden = true;
            h2.replaceWith(anchor);
          } else {
            h2.remove();
          }
        }
      });
    }

    // Code drawer: one card per section that has code, plus an "About" card with the lede. One card open at a time.
    const lede = main.querySelector('.vs-docs-hero-lede');
    // Anything with data-vs-drawer="Title" goes to the drawer under that title; so does every code block (titled by its heading).
    const blocks = Array.from(main.querySelectorAll('.vs-docs-content .vs-docs-code-block, .vs-docs-content [data-vs-drawer]'))
      .filter((el) => !el.parentElement.closest('[data-vs-drawer]'));
    if (!lede && !blocks.length) return;
    const titleOf = (el) => {
      if (el.hasAttribute('data-vs-drawer')) return el.getAttribute('data-vs-drawer');
      let n = el;
      while (n && !n.classList.contains('vs-docs-content')) {
        while (n.previousElementSibling) {
          n = n.previousElementSibling;
          if (/^H[23]$/.test(n.tagName)) return n.textContent.trim();
          const hs = n.querySelectorAll ? n.querySelectorAll('h2, h3') : [];
          if (hs.length) return hs[hs.length - 1].textContent.trim();
        }
        n = n.parentElement;
      }
      return 'Code';
    };
    const cards = [];
    if (lede) cards.push({ title: 'About', note: lede.cloneNode(true) });
    blocks.forEach((block) => {
      const title = titleOf(block);
      let card = cards.find((c) => !c.note && c.title === title);
      if (!card) { card = { title, nodes: [] }; cards.push(card); }
      card.nodes.push(block);
    });

    const scrim = document.createElement('div');
    scrim.className = 'vs-docs-scrim';
    const drawer = document.createElement('aside');
    drawer.className = 'vs-docs-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Code');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = '<div class="vs-docs-drawer-head"><h2>Code</h2><button type="button" class="vs-docs-drawer-close">Close</button></div><div class="vs-docs-drawer-body"></div>';
    const body = drawer.querySelector('.vs-docs-drawer-body');
    cards.forEach((card, i) => {
      const acc = document.createElement('div');
      acc.className = 'vs-docs-acc' + (i === 0 ? ' is-open' : '');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-expanded', String(i === 0));
      btn.innerHTML = `<span></span>${arrow}`;
      btn.firstChild.textContent = card.title;
      const panel = document.createElement('div');
      panel.className = 'vs-docs-acc-body';
      if (card.note) { card.note.className = 'vs-docs-acc-note'; panel.appendChild(card.note); }
      else card.nodes.forEach((n) => panel.appendChild(n));
      acc.append(btn, panel);
      btn.addEventListener('click', () => {
        const wasOpen = acc.classList.contains('is-open');
        body.querySelectorAll('.vs-docs-acc').forEach((a) => { a.classList.remove('is-open'); a.firstChild.setAttribute('aria-expanded', 'false'); });
        if (!wasOpen) { acc.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      });
      body.appendChild(acc);
    });
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'vs-docs-fab';
    fab.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></svg>Code';
    document.body.append(scrim, drawer, fab);

    const closeBtn = drawer.querySelector('.vs-docs-drawer-close');
    const open = () => {
      root.classList.add('vs-docs-code-open');
      drawer.setAttribute('aria-hidden', 'false');
      fab.hidden = true;
      setTimeout(() => closeBtn.focus(), 60);
    };
    const close = () => {
      root.classList.remove('vs-docs-code-open');
      drawer.setAttribute('aria-hidden', 'true');
      fab.hidden = false;
      fab.focus();
    };
    fab.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    scrim.addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('vs-docs-code-open')) close(); });
  }

  // shell.js sits at the end of <body>, so the menu mount already exists: draw the menu now, before the first paint, so
  // it never shows empty and its saved place is restored without a jump. `enhance` still waits for the whole document.
  if (document.getElementById('vs-docs-sidebar-mount')) renderSidebar();
  else document.addEventListener('DOMContentLoaded', renderSidebar);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance);
  else enhance();
})();
