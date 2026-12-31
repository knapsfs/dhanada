import { defineComponent, h, shallowRef, onBeforeUnmount, onMounted, watch } from "vue";
import { Chart, LineController, DoughnutController, BarController } from "chart.js";

Chart.register(LineController, DoughnutController, BarController);
function chart(type) {
	return defineComponent({
		name: type + "Chart",
		props: ["data", "options", "plugins", "width", "height"],
		setup(props) {
			let instance;
			const canvas = shallowRef(null);
			const data = () => ({
				...props.data,
				datasets: props.data.datasets.map((item) => ({ ...item })),
			});
			onMounted(() => {
				instance = new Chart(canvas.value, {
					type,
					data: data(),
					options: props.options,
					plugins: props.plugins,
				});
			});
			watch(
				() => [props.data, props.options],
				() => {
					if (!instance) return;
					instance.data = data();
					instance.options = props.options || {};
					instance.update();
				},
				{ flush: "post" }
			);
			onBeforeUnmount(() => instance?.destroy());
			return () =>
				h("canvas", {
					ref: canvas,
					role: "img",
					width: props.width ?? 300,
					height: props.height ?? 150,
				});
		},
	});
}
export const Line = chart("line");
export const Doughnut = chart("doughnut");
export const Bar = chart("bar");
