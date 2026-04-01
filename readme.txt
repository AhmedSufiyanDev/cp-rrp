Useful queries
zgrep "handle_con_bajao length" CP-RRP-backend-out_*|awk -F: '{print $1}'|uniq