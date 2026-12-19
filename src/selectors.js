export const SELECTORS = {
  leftColumn: "#column-left",
  centerColumn: "#column-center",
  rightColumn: "#column-right",

  sidebarHeader: ".sidebar-header",
  sidebarSliderActive:
    ":scope > .tabs-container > .tabs-tab.active, .sidebar-slider-item.active",
  sidebarBackButton: ".sidebar-back-button",
  foldersContainer: "#folders-container",
  chatlistScrollable:
    "#column-left #folders-container .scrollable-y, #column-left .chatlist-container .scrollable-y, #column-left .scrollable-y",

  searchInput: "#column-left .input-search-input",
  searchPanels: "#search-container, .search-super, .chatlist-search",
  openMenu:
    ".btn-menu.active, .btn-menu-overlay, #column-left .btn-menu.was-open",

  chatRow: ".chatlist-chat[data-peer-id]",
  leftChatRow: "#column-left .chatlist-chat[data-peer-id]",
  activeLeftChat: ".chatlist-chat.active[data-peer-id]",
  forumTopicWrapper: ".forum-topics, .chatlist-topics, [data-thread-id]",

  peerTitle: ".peer-title",
  avatarPhoto: "img.avatar-photo",
  dialogSubtitle: ".dialog-subtitle",
  unreadBadge: ".dialog-subtitle-badge",
  unmutedUnreadBadge:
    ".dialog-subtitle-badge:not(.is-muted), .badge.primary:not(.is-muted)",

  activeChat: "#column-center .chat.active",
  anyChat: "#column-center .chat",
  chatHeaderPeer: ".topbar [data-peer-id], .chat-info [data-peer-id]",
  chatHeaderTitle: ".chat-info .peer-title, .topbar .peer-title",

  rightProfileRow: "#column-right .row",
  rowSubtitle: ".row-subtitle",
  rowTitle: ".row-title",

  messageBubble: ".bubble[data-mid]",
  messageInput: '.input-message-input[contenteditable="true"]',
  inputPlaceholderSpan:
    ".chat-input .input-field-placeholder, .input-message-container .input-field-placeholder",
};
