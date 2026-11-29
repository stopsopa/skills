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

# remove
  npx skills remove PARTICULAR_SKILL -y
  npx skills remove PARTICULAR_SKILL -y -g

```

# paths

- [.agents/skills/docker-coding-style](https://github.com/stopsopa/stopsopa.github.io/tree/master/.agents/skills/docker-coding-style)
- [bash/hardlink](https://github.com/stopsopa/stopsopa.github.io/tree/master/bash/hardlink)
- [skills/bash-scripting](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/bash-scripting)
- [skills/bash-tests](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/bash-tests)
- [skills/coding-style](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/coding-style)
- [skills/docker-coding-style](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/docker-coding-style)
- [skills/grug](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/grug)
- [skills/modal](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/modal)
- [skills/popover-api](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/popover-api)
- [skills/preprocessor](https://github.com/stopsopa/stopsopa.github.io/tree/master/skills/preprocessor)

# dev note

run in https://github.com/stopsopa/stopsopa.github.io

```sh

/bin/bash .github/skills-release.sh --dry-run

```
