{{--
    VectorSticker Cascade — the blocks of a container appear one by one in reading order (top row first, left to right), slowly at
    first and then faster and faster. Several cascades on one page play in order: each one can wait for another (`after`).

    The component IS the container (no wrapper): `as` picks the tag; use it as your grid. Its direct children are the blocks.
    Needs blade/cascade.js loaded in <head> with VsCascade.auto() right after it, so the blocks are hidden as the page is parsed
    (a script at the end of <body> can run after the first paint, and the blocks would flash). The CSS is the `vs-cascade` block of blade/components.css. Without the script, with reduced
    motion or JavaScript off, the blocks are simply shown.

    Props:
      as      div | section | main | ul | ol | article | aside | header | footer | nav (default: div; any other value falls back to div)
      name    optional; letters, digits, - and _ only (anything else is dropped). Unique on the page. Other cascades use it in `after`.
      after   reveal (default: after the <x-vs-reveal> curtain, at once if the page has none) | none (at once) | the name of a cascade
      offset  whole ms added to that moment (default 0); negative starts earlier, so the two overlap
      items   optional CSS selector (at most 200 characters): the blocks are the elements inside that match it, instead of the
              direct children, so several grids play as one flow (e.g. ".stats > *, .grid > *")
      play    bool (default: true) — false renders the container with plain blocks
    Slot: the blocks. Other attributes (class, id, aria-*) are passed to the container.
--}}
@props([
    'as' => 'div',
    'name' => null,
    'after' => 'reveal',
    'offset' => 0,
    'items' => null,
    'play' => true,
])

@php
    $tag = in_array($as, ['div', 'section', 'main', 'ul', 'ol', 'article', 'aside', 'header', 'footer', 'nav'], true) ? $as : 'div';
    $safeName = is_string($name) && preg_match('/^[A-Za-z0-9_-]+$/', $name) === 1 ? $name : null;
    $safeAfter = is_string($after) && preg_match('/^[A-Za-z0-9_-]+$/', $after) === 1 ? $after : 'reveal';
    $safeOffset = is_numeric($offset) ? (int) round((float) $offset) : 0;
    $safeItems = is_string($items) && trim($items) !== '' && strlen($items) <= 200 ? trim($items) : null;
    $data = $play ? array_filter([
        'data-vs-cascade' => '',
        'data-vs-cascade-name' => $safeName,
        'data-vs-cascade-after' => $safeAfter,
        'data-vs-cascade-offset' => $safeOffset !== 0 ? (string) $safeOffset : null,
        'data-vs-cascade-items' => $safeItems,
    ], fn ($v) => $v !== null) : [];
@endphp

<{{ $tag }} {{ $attributes->merge($data) }}>
    {{ $slot }}
</{{ $tag }}>
