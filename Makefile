CLAUDE ?= claude
PLUGIN := ./plugins/oyt

.PHONY: check validate test

check: validate test

validate:
	"$(CLAUDE)" plugin validate .
	"$(CLAUDE)" plugin validate "$(PLUGIN)"

test:
	"$(CLAUDE)" plugin test "$(PLUGIN)"
