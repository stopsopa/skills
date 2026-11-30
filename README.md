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
npx skills add stopsopa/skills -s bash-scripting -a claude-code universal -y
npx skills add stopsopa/skills -s bash-tests -a claude-code universal -y
npx skills add stopsopa/skills -s coding-style -a claude-code universal -y
npx skills add stopsopa/skills -s docker-coding-style -a claude-code universal -y
npx skills add stopsopa/skills -s grug -a claude-code universal -y
npx skills add stopsopa/skills -s modal -a claude-code universal -y
npx skills add stopsopa/skills -s popover-api -a claude-code universal -y
npx skills add stopsopa/skills -s preprocessor -a claude-code universal -y
npx skills add stopsopa/skills -s prettier -a claude-code universal -y

# remove
  npx skills remove PARTICULAR_SKILL -y
  npx skills remove PARTICULAR_SKILL -y -g

```

# paths

- [\[docker-coding-style\]&nbsp;&nbsp;-&nbsp;&nbsp;.agents/skills/docker-coding-style](https://github.com/stopsopa/stopsopa.github.io/tree/master/.agents/skills/docker-coding-style)
- [\[hardlink\]&nbsp;&nbsp;-&nbsp;&nbsp;bash/hardlink](https://github.com/stopsopa/stopsopa.github.io/tree/master/bash/hardlink)
- [\[bash-scripting\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/bash-scripting](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/bash-scripting)
- [\[bash-tests\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/bash-tests](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/bash-tests)
- [\[coding-style\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/coding-style](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/coding-style)
- [\[docker-coding-style\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/docker-coding-style](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/docker-coding-style)
- [\[grug\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/grug](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/grug)
- [\[modal\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/modal](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/modal)
- [\[popover-api\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/popover-api](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/popover-api)
- [\[preprocessor\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/preprocessor](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/preprocessor)
- [\[prettier\]&nbsp;&nbsp;-&nbsp;&nbsp;skills/prettier](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/prettier)

# dev note

run in https://github.com/stopsopa/stopsopa.github.io

```sh

/bin/bash .github/skills-release.sh --dry-run

```
