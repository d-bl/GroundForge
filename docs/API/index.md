---
layout: default
title: API
sidebar: API
---

* [Current User Interfaces](#current-user-interfaces)
* [Work in progress](#widgets--work-in-progress)
* [Demonstrators](#demonstrators)
* [Create your own variant](#create-your-own-variant)
* [Java environment](#java-environment)
* [Notes on the HTML/JS code](#notes-on-the-htmljs-code)
  * [URL query](#url-query)
  * [Inline SVG](#inline-svg)
  * [Event handling](#event-handling)
  * [Animation alias nudging nodes](#animation-alias-nudging-nodes)
    * [pair.html](#pairhtml)
    * [thread.html](#threadhtml)
  * [Download SVG](#download-svg)

GroundForge generates bobbin-lace thread diagrams from pair diagrams.

Current User Interfaces
=======================

* The initial editor (known as _tiles_ until 2023) is split into
  * [pattern editor](/GroundForge/pattern)
  * [stitches](/GroundForge/stitches)
  * [droste](/GroundForge/droste)
* Later pages
  * [nets](/GroundForge/nets)
  * [snow mixer](/GroundForge/mix4snow)
  * [symmetry](/GroundForge/symmetry)

Widgets / Work in progress
================

To update the JSDoc pages, run `generate-API-jsdoc.sh` from the repository
root with Node.js 18+ and npm installed.

The following components are shared between pages:

* [Stitch gallery](stitch-gallery) is used by _nets_, _stitches_, and _droste_.
* [Panels](panels) is intended for reuse across pages; the stitch gallery is not
  yet flexible enough to use together.
* [Hybrid](../drosteMixer.md) combines features of
  _stitches_, _droste_, and a new _drosteMixer_. The snow galleries of the latter were inspired by
  [snow with two droste steps](/GroundForge-help/snow-mix/droste) and connects
  3/6 pair snowflakes [asymmetrically](/GroundForge-help/snow-mix/droste/#spiderysnowyasym-connections/).
  It could eventually replace the three pages by hiding or omitting components.
* [Tiling gallery](/GroundForge/tileGallery) is being developed both standalone
  and for the hybrid page.

Demonstrators
=============

These small examples show components that can be adapted or combined into
new pages. See also [URL query](#url-query).

| source                    | examples see&nbsp;also&nbsp;[query](#url-query)                            | notes                                                                                                                                                                                                                                          |
|:--------------------------|----------------------------------------------------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [proto.html][protoCode] | [spiders][protoSpiders], [rose][protoRose] | Pattern definition. |
| [sheet.html][sheetCode] | [sheet.html](sheet.html) | Pattern families: a simplified, hardcoded variant of the [page](/GroundForge/sheet.html) that accepts [Tesselace patterns](/tesselace-to-gf/). See [variations][explanation]. |

[explanation]: /GroundForge-help/Reshape-Patterns

[protoSpiders]:  proto.html?patchWidth=20&patchHeight=20&tile=5-----5-----,-CDDD632AAAB,566666322222,566666322222,566666322222,566666-22222&shiftColsSW=-6&shiftRowsSW=6&shiftColsSE=6&shiftRowsSE=6

[protoRose]:  proto.html?patchWidth=8&patchHeight=14&footside=b,-,a,-&tile=831,4-7,-5-&shiftColsSW=-2&shiftRowsSW=2&shiftColsSE=2&shiftRowsSE=2

[protoCode]: {{ site.github.repository_url }}/blob/master/docs/API/proto.html

[sheetCode]: {{ site.github.repository_url }}/blob/master/docs/API/sheet.html

[GFCode]: {{ site.github.repository_url }}/blob/master/src/main/scala/dibl


Create your own variant
=======================

1. Create a directory with `api` and `js` subdirectories.
2. Download the raw [demonstrator sources](https://github.com/d-bl/GroundForge/tree/master/docs/API)
   into `api` and their referenced [scripts](https://github.com/d-bl/GroundForge/tree/master/docs/js)
   into `js`.
3. Open and adapt the local pages. Find more example URL queries on [MAE-gf](/MAE-gf).

Java environment
================

The functions in `GroundForge-opt.js` are also available for a JVM.
Download a JAR from [releases](https://github.com/d-bl/GroundForge/releases),
using the source zip or tar from the same release for the files above. 
Alternatively, clone the repository and import the project into an IDE
as a Maven project, not an SBT project.
Run `mvn clean install -DskipTests` to build a JAR in
`target`, or use a `toJS` script to build `GroundForge-opt.js`.

File access and plain Scala libraries are limited to the test classes.
The tests run with Maven or by your IDE.
Library methods generally exchange primitive values; the host
language can retain complex data between calls.

GitHub builds the site with Jekyll. See how to
[test locally](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/testing-your-github-pages-site-locally-with-jekyll)
or [publish a fork](/GroundForge-help/Stable).


Notes on the HTML/JS code
=========================

URL query
---------

The link buttons of the _pattern_ and _stitches_ pages assemble query parameters from form fields.
The former _tiles_ used hidden fields for stitches, the new stitches field has a single text field.
Clicking a stitch in the diagram creates the query parameter.
These arguments are passed on to configuration functions;
see `TilesConfig.queryFields` for their current usage.
Droste patterns use additional parameters, `API/proto.html` uses only some of the parameters,
and `API/sheet.html` does not use a query at all.

Inline SVG
----------
The demonstrators assign SVG content to `<div>` elements with one of the following methods:

    d3.select('#someId').html(svg)
    document.getElementById("someId").innerHTML = svg

The first requires `js/d3.v4.min.js`, also used for nudging nodes; the second
throws an exception if the element ID is absent. The SVG is generated by
`js/GroundForge-opt.js`, compiled from [Scala.js code][GFCode] with `@JSExport`
annotations.

Event handling
--------------
Except for _pattern families_, diagrams include event handlers. Stitch SVG
elements use `onclick="clickedStitch(event)"`; bobbins and thread starts use
`onclick="clickedThread(event)"`. In `proto.html`, stitches use
`onclick="resetStitch(event)"` and hidden form fields use `onchange="showProto()"`.

Animation alias nudging nodes
-----------------------------

### pair.html

`PairSvg.render` generates pair-diagram SVG with
[4-colors-per-stitch](/GroundForge-help/color-rules). Each `link` ID concatenates
its source and target `node` IDs. SVG element IDs are unique, but the
identifiers in pop-up titles are unique only within the bold area of the pattern:

    <path id="r0c4-r1c3" class="link" d="..." style="..."></path>
    <g id="r0c4" class="node" transform="..."><title>ctc - a1</title>ct - a1</g>
    <g id="r1c3" class="node" transform="..."><title>ctc - a1</title>ctct - b2</g>

`js/nudgePairs.js` uses these IDs to bind data for D3js and updates the `d` and
`transform` attributes according to its forces.

### thread.html

`showGraph` in `thread.html` renders and nudges thread diagrams and old-style
pair diagrams. Scala.js data structures are paired with SVG elements to compute
forces; a Scala.js method uses that data to calculate the `d` attributes of links
(lines connecting nodes alias stitches) with shortened starts or ends.

Download SVG
------------
A download link can be created as follows:

    var encoded = encodeURIComponent('<!--?xml version="1.0" encoding="UTF-8"?-->' + svg)
    var el = document.getElementById("someId")
    el.setAttribute('href', 'data:image/svg+xml,' + encoded)
    el.setAttribute('download', 'some-file-name.svg')

To avoid overwhelming browsers with duplicate data, some pages set the download
content only when needed. On desktop, the href is set on hover; touch devices do
not have a hover event.
