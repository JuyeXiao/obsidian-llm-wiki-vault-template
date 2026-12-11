---
tags: []
keywords: 
summary:
type: workstation_note
connections: 
created: <% tp.file.creation_date() %>
---

# <% tp.file.title %>

**Select Connection:** `INPUT[inlineListSuggester(optionQuery("PARA/PROJECTS"), optionQuery("PARA/AREAS"), optionQuery("PARA/WORKSTATION"), optionQuery("PARA/RESOURCES/DOCUMENTATIONS"), useLinks(true)):connections]`

# Overview

## Summary

## Details

## Related

# 🔗 Referenced By

```datacorejsx
const H = await dc.require(dc.headerLink("SYSTEM/SCRIPTS/datacore_helpers.md", "Helpers"));

return function ReferencedBy() { return <H.ConnectionBacklinks emptyText="No notes reference this note yet" />; }
```
