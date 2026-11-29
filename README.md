# TLDR

- https://raw.githubusercontent.com/stopsopa/skills/refs/heads/main/README.md
- https://github.com/stopsopa/skills/blob/main/README.md
- [ls -la - report](https://github.com/stopsopa/skills/edit/main/README.md)
- https://github.com/stopsopa/stopsopa.github.io/blob/master/.github/skills-release.README.md

# all skills present

```sh

npm install -g skills

npx skills add https://github.com/stopsopa/skills/tree/main/bash/hardlink -a claude-code universal -y
npx skills add https://github.com/stopsopa/skills/tree/main/page -a claude-code universal -y
npx skills add stopsopa/skills -s bash-scripting -a claude-code universal -y
npx skills add stopsopa/skills -s bash-tests -a claude-code universal -y
npx skills add stopsopa/skills -s coding-style -a claude-code universal -y
npx skills add stopsopa/skills -s docker-coding-style -a claude-code universal -y
npx skills add stopsopa/skills -s grug -a claude-code universal -y
npx skills add stopsopa/skills -s modal -a claude-code universal -y
npx skills add stopsopa/skills -s page -a claude-code universal -y
npx skills add stopsopa/skills -s popover-api -a claude-code universal -y
npx skills add stopsopa/skills -s preprocessor -a claude-code universal -y

# remove
  npx skills remove find-skills -y
  npx skills remove find-skills -y -g

```

# dev note

run in https://github.com/stopsopa/stopsopa.github.io

```sh

/bin/bash .github/skills-release.sh --dry-run

```
