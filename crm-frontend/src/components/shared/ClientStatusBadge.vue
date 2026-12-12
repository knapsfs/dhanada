<template>
	<Badge :label="displayLabel" :theme="badgeTheme" variant="subtle" :size="size" />
</template>

<script setup>
import { computed } from "vue";
import { Badge } from "frappe-ui";

const props = defineProps({
	status: { type: String, default: "Not a Client" },
	size: { type: String, default: "sm" },
});

const displayLabel = computed(() => props.status || "Not a Client");

const badgeTheme = computed(() => {
	switch (displayLabel.value) {
		case "Active":
			return "green";
		case "Inactive":
			return "gray";
		case "Deceased":
			return "red";
		case "Not a Client":
		default:
			return "amber";
	}
});
</script>
