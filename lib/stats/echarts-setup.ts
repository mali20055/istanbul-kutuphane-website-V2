// ECharts yalnız istatistik sayfasında, dinamik içe aktarmayla yüklenir (K-43). Modüler kurulum: yalnız
// kullanılan grafik türü ve bileşenler pakete girer; SVG çizici keskin, metin seçilebilir ve hafif.
import { init, use as registerModules } from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { AriaComponent, GridComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';

registerModules([BarChart, GridComponent, TooltipComponent, AriaComponent, SVGRenderer]);

export { init };
