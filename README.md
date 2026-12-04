# TLDR

- [RAW this file](https://raw.githubusercontent.com/stopsopa/skills/refs/heads/main/README.md)
- [ls -la - report](https://github.com/stopsopa/skills/blob/main/ls.txt)
- [edit template](https://github.com/stopsopa/stopsopa.github.io/blob/master/.github/skills-release.README.md)
- [pipeline](https://github.com/stopsopa/stopsopa.github.io/actions)
- [stopsopa.github.io/pages/ai/index.html#skills](https://stopsopa.github.io/pages/ai/index.html#skills) `add [skill] || [skills]`

# all skills present

```sh

npm install -g skills

npx skills add https://github.com/stopsopa/skills/tree/main/bash/hardlink -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/bash-scripting -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/bash-tests -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/coding-style -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/docker-coding-style -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/grug -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/modal -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/popover-api -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/prettier -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/skills_search_other_too/textarea-resize -a claude-code universal -y


    npx skills add stopsopa/skills --all -a claude-code universal
        npx skills add stopsopa/skills --list

    npx skills add stopsopa/gcp-css -a claude-code universal -y -g
    npx skills add stopsopa/tabs -a claude-code universal -y -g
    npx skills add stopsopa/ace-editor-webcomponent -a claude-code universal -y -g
    npx skills add stopsopa/xx -a claude-code universal -y -g
    npx skills add stopsopa/envprocessor -a claude-code universal -y -g
    npx skills add stopsopa/alert-webcomponent -a claude-code universal -y -g
    npx skills add stopsopa/monaco-editor-webcomponent -a claude-code universal -y -g
    npx skills add stopsopa/gits -a claude-code universal -y -g
    npx skills add stopsopa/queryParams -a claude-code universal -y -g

# remove
  npx skills remove PARTICULAR_SKILL -y
  npx skills remove PARTICULAR_SKILL -y -g


```

- https://github.com/stopsopa/skills#all-skills-present

---

- https://github.com/stopsopa/xx/tree/main/xx
- https://github.com/stopsopa/gcp-css/tree/main/gcp-css
- https://github.com/stopsopa/tabs/tree/master/skills/vanilla-tabs
- https://github.com/stopsopa/ace-editor-webcomponent/tree/main/ace-editor-web-component
- https://github.com/stopsopa/envprocessor/tree/main/.agents/skills/envprocessor
- https://github.com/stopsopa/alert-webcomponent/tree/main/.agents/skills/alert-webcomponent
- https://github.com/stopsopa/monaco-editor-webcomponent
- https://github.com/stopsopa/gits
- https://stopsopa.github.io/queryParams

# paths

- [\[hardlink\]&nbsp;&nbsp;-&nbsp;&nbsp;bash/hardlink](https://github.com/stopsopa/stopsopa.github.io/tree/master/bash/hardlink)
- [\[bash-scripting\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/bash-scripting](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/bash-scripting)
- [\[bash-tests\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/bash-tests](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/bash-tests)
- [\[coding-style\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/coding-style](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/coding-style)
- [\[docker-coding-style\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/docker-coding-style](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/docker-coding-style)
- [\[grug\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/grug](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/grug)
- [\[modal\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/modal](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/modal)
- [\[popover-api\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/popover-api](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/popover-api)
- [\[prettier\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/prettier](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/prettier)
- [\[textarea-resize\]&nbsp;&nbsp;-&nbsp;&nbsp;skills_search_other_too/textarea-resize](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills_search_other_too/textarea-resize)

# dev note

run in https://github.com/stopsopa/stopsopa.github.io

```sh

/bin/bash .github/skills-release.sh --dry-run

```
