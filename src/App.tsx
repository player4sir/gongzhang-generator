import { useState, useRef, useEffect } from 'react';
import { Download, RotateCcw, Eye, Settings } from 'lucide-react';

interface SealConfig {
  companyName: string;
  fontSize: number;
  borderWidth: number;
  includeCode: boolean;
  sealCode: string;
  policeCode: string;
  includePoliceCode: boolean;
  transparentBackground: boolean;
  outerRadius: number;
  starSize: number;
  weatheringEffect: boolean;
  weatheringIntensity: number;
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [config, setConfig] = useState<SealConfig>({
    companyName: '示例科技有限公司',
    fontSize: 16,
    borderWidth: 3,
    includeCode: true,
    sealCode: '1234567890123',
    policeCode: '京公网安备11010802000001号',
    includePoliceCode: false,
    transparentBackground: false,
    outerRadius: 80,
    starSize: 20,
    weatheringEffect: false,
    weatheringIntensity: 30,
  });

  const drawSeal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布尺寸
    canvas.width = 200;
    canvas.height = 200;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // 清空画布
    if (config.transparentBackground) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // 设置公章颜色
    ctx.strokeStyle = '#DC2626';
    ctx.fillStyle = '#DC2626';
    ctx.lineWidth = config.borderWidth;

    // 绘制外圆
    ctx.beginPath();
    ctx.arc(centerX, centerY, config.outerRadius, 0, 2 * Math.PI);
    ctx.stroke();

    // 绘制五角星（居中）
    drawStar(ctx, centerX, centerY, config.starSize);

    // 绘制环排文字
    drawCircularText(ctx, centerX, centerY);

    // 绘制公安备案编号（如果启用）
    if (config.includePoliceCode && config.policeCode) {
      drawPoliceCode(ctx, centerX, centerY);
    }

    // 应用淡化效果（如果启用）
    if (config.weatheringEffect) {
      applyWeatheringEffect(ctx, canvas.width, canvas.height);
    }
  };

  const drawStar = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    const spikes = 5;
    const outerRadius = size;
    const innerRadius = size * 0.4;

    let rot = Math.PI / 2 * 3;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(x, y - outerRadius);

    for (let i = 0; i < spikes; i++) {
      const x1 = x + Math.cos(rot) * outerRadius;
      const y1 = y + Math.sin(rot) * outerRadius;
      ctx.lineTo(x1, y1);
      rot += step;

      const x2 = x + Math.cos(rot) * innerRadius;
      const y2 = y + Math.sin(rot) * innerRadius;
      ctx.lineTo(x2, y2);
      rot += step;
    }

    ctx.lineTo(x, y - outerRadius);
    ctx.closePath();
    ctx.fill();
  };

  const drawCircularText = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
    // 只显示企业名称，编码单独处理
    const companyName = config.companyName;
    if (!companyName) return;

    const textLength = companyName.length;
    const radius = config.outerRadius - 15;

    // 设置字体为简化宋体
    ctx.font = `${config.fontSize}px "SimSun", "宋体", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#DC2626';

    // 企业名称固定在上半圆弧，最大角度不超过π（180度）
    // 这样可以避免与下方编码区域重叠
    let angleRange: number;
    if (textLength <= 6) {
      angleRange = Math.PI * 0.6; // 短名称用较小角度
    } else if (textLength <= 10) {
      angleRange = Math.PI * 0.75;
    } else if (textLength <= 15) {
      angleRange = Math.PI * 0.9;
    } else {
      angleRange = Math.PI * 1.0; // 长名称最大不超过π，确保在上半圆
    }

    // 起始角度：从左上方开始，确保从左到右顺时针排列
    const startAngle = -Math.PI / 2 - angleRange / 2;
    const charAngle = angleRange / (textLength - 1); // 调整间距计算

    // 绘制企业名称（从左到右环绕）
    for (let i = 0; i < textLength; i++) {
      // 从左上方开始，顺时针方向排列
      const angle = startAngle + charAngle * i;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      ctx.save();
      ctx.translate(x, y);
      // 调整文字方向，使其沿着圆弧切线方向
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(companyName[i], 0, 0);
      ctx.restore();
    }

    // 如果包含编码，在底部弧形显示
    if (config.includeCode && config.sealCode) {
      drawBottomCode(ctx, centerX, centerY);
    }
  };

  const drawBottomCode = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
    const code = config.sealCode;
    if (!code) return;

    const codeLength = code.length;
    const radius = config.outerRadius - 15;

    // 设置较小的字体用于编码
    ctx.font = `${Math.floor(config.fontSize * 0.8)}px "SimSun", "宋体", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#DC2626';

    // 编码显示在底部弧形，确保与上方企业名称分离
    const codeAngleRange = Math.PI * 0.7; // 编码的角度范围，稍小一些
    const codeStartAngle = Math.PI / 2 - codeAngleRange / 2; // 从底部左侧开始
    const codeCharAngle = codeAngleRange / (codeLength - 1);

    for (let i = 0; i < codeLength; i++) {
      const angle = codeStartAngle + codeCharAngle * i;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
  };

  const drawPoliceCode = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
    if (!config.policeCode) return;

    ctx.font = `${Math.floor(config.fontSize * 0.6)}px SimSun, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#DC2626';

    // 将公安备案编号放在底部
    const y = centerY + config.outerRadius - 25;
    ctx.fillText(config.policeCode, centerX, y);
  };

  const applyWeatheringEffect = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const intensity = config.weatheringIntensity / 100;

    for (let i = 0; i < data.length; i += 4) {
      // 只处理红色像素（公章颜色）
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      // 检查是否是红色像素（公章颜色）
      if (r > 150 && g < 100 && b < 100 && a > 0) {
        // 随机淡化效果
        const random = Math.random();

        if (random < intensity) {
          // 随机减少透明度，模拟墨水不均匀
          const fadeAmount = Math.random() * 0.7 + 0.3; // 0.3-1.0 的随机值
          data[i + 3] = Math.floor(a * fadeAmount);
        }

        // 添加一些随机的颜色变化，模拟墨水浓淡
        if (random < intensity * 0.5) {
          const colorVariation = Math.random() * 30 - 15; // -15 到 +15 的随机变化
          data[i] = Math.max(0, Math.min(255, r + colorVariation));
          data[i + 1] = Math.max(0, Math.min(255, g + colorVariation * 0.3));
          data[i + 2] = Math.max(0, Math.min(255, b + colorVariation * 0.3));
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  };

  const exportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 创建高分辨率画布用于导出
    const exportCanvas = document.createElement('canvas');
    const exportCtx = exportCanvas.getContext('2d');
    if (!exportCtx) return;

    const scale = 3; // 提高导出分辨率
    exportCanvas.width = 300 * scale;
    exportCanvas.height = 300 * scale;

    const centerX = exportCanvas.width / 2;
    const centerY = exportCanvas.height / 2;

    // 设置背景
    if (config.transparentBackground) {
      exportCtx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);
    } else {
      exportCtx.fillStyle = 'white';
      exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    }

    // 设置公章颜色和线宽
    exportCtx.strokeStyle = '#DC2626';
    exportCtx.fillStyle = '#DC2626';
    exportCtx.lineWidth = config.borderWidth * scale;

    // 绘制外圆
    exportCtx.beginPath();
    exportCtx.arc(centerX, centerY, config.outerRadius * scale, 0, 2 * Math.PI);
    exportCtx.stroke();

    // 绘制五角星
    drawStarHighRes(exportCtx, centerX, centerY, config.starSize * scale);

    // 绘制环排文字
    drawCircularTextHighRes(exportCtx, centerX, centerY, scale);

    // 绘制公安备案编号
    if (config.includePoliceCode && config.policeCode) {
      drawPoliceCodeHighRes(exportCtx, centerX, centerY, scale);
    }

    // 应用淡化效果（如果启用）
    if (config.weatheringEffect) {
      applyWeatheringEffectHighRes(exportCtx, exportCanvas.width, exportCanvas.height);
    }

    // 导出为PNG
    const link = document.createElement('a');
    link.download = `${config.companyName}-公章.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  };

  const drawStarHighRes = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    const spikes = 5;
    const outerRadius = size;
    const innerRadius = size * 0.4;

    let rot = Math.PI / 2 * 3;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(x, y - outerRadius);

    for (let i = 0; i < spikes; i++) {
      const x1 = x + Math.cos(rot) * outerRadius;
      const y1 = y + Math.sin(rot) * outerRadius;
      ctx.lineTo(x1, y1);
      rot += step;

      const x2 = x + Math.cos(rot) * innerRadius;
      const y2 = y + Math.sin(rot) * innerRadius;
      ctx.lineTo(x2, y2);
      rot += step;
    }

    ctx.lineTo(x, y - outerRadius);
    ctx.closePath();
    ctx.fill();
  };

  const drawCircularTextHighRes = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, scale: number) => {
    const companyName = config.companyName;
    if (!companyName) return;

    const textLength = companyName.length;
    const radius = (config.outerRadius - 15) * scale;

    // 设置字体为简化宋体
    ctx.font = `${config.fontSize * scale}px "SimSun", "宋体", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#DC2626';

    // 计算角度范围 - 高分辨率版本
    let angleRange: number;
    if (textLength <= 6) {
      angleRange = Math.PI * 0.6;
    } else if (textLength <= 10) {
      angleRange = Math.PI * 0.75;
    } else if (textLength <= 15) {
      angleRange = Math.PI * 0.9;
    } else {
      angleRange = Math.PI * 1.0;
    }

    const startAngle = -Math.PI / 2 - angleRange / 2;
    const charAngle = angleRange / (textLength - 1);

    // 绘制企业名称
    for (let i = 0; i < textLength; i++) {
      const angle = startAngle + charAngle * i;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(companyName[i], 0, 0);
      ctx.restore();
    }

    // 绘制编码
    if (config.includeCode && config.sealCode) {
      drawBottomCodeHighRes(ctx, centerX, centerY, scale);
    }
  };

  const drawBottomCodeHighRes = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, scale: number) => {
    const code = config.sealCode;
    if (!code) return;

    const codeLength = code.length;
    const radius = (config.outerRadius - 15) * scale;

    ctx.font = `${Math.floor(config.fontSize * 0.8) * scale}px "SimSun", "宋体", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#DC2626';

    const codeAngleRange = Math.PI * 0.7;
    const codeStartAngle = Math.PI / 2 - codeAngleRange / 2;
    const codeCharAngle = codeAngleRange / (codeLength - 1);

    for (let i = 0; i < codeLength; i++) {
      const angle = codeStartAngle + codeCharAngle * i;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
  };

  const drawPoliceCodeHighRes = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, scale: number) => {
    if (!config.policeCode) return;

    ctx.font = `${Math.floor(config.fontSize * 0.6) * scale}px SimSun, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#DC2626';

    const y = centerY + (config.outerRadius - 25) * scale;
    ctx.fillText(config.policeCode, centerX, y);
  };

  const applyWeatheringEffectHighRes = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const intensity = config.weatheringIntensity / 100;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      // 检查是否是红色像素（公章颜色）
      if (r > 150 && g < 100 && b < 100 && a > 0) {
        const random = Math.random();

        // 随机淡化效果
        if (random < intensity) {
          const fadeAmount = Math.random() * 0.7 + 0.3;
          data[i + 3] = Math.floor(a * fadeAmount);
        }

        // 颜色变化效果
        if (random < intensity * 0.5) {
          const colorVariation = Math.random() * 30 - 15;
          data[i] = Math.max(0, Math.min(255, r + colorVariation));
          data[i + 1] = Math.max(0, Math.min(255, g + colorVariation * 0.3));
          data[i + 2] = Math.max(0, Math.min(255, b + colorVariation * 0.3));
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  };

  const resetConfig = () => {
    setConfig({
      companyName: '示例科技有限公司',
      fontSize: 16,
      borderWidth: 3,
      includeCode: true,
      sealCode: '1234567890123',
      policeCode: '京公网安备11010802000001号',
      includePoliceCode: false,
      transparentBackground: false,
      outerRadius: 80,
      starSize: 20,
      weatheringEffect: false,
      weatheringIntensity: 30,
    });
  };

  const generateRandomCode = () => {
    const randomCode = Math.floor(Math.random() * 10000000000000).toString().padStart(13, '0');
    setConfig({ ...config, sealCode: randomCode });
  };

  useEffect(() => {
    drawSeal();
  }, [config]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-red-900 mb-2">公章生成器(BY mzstudio)</h1>
          <p className="text-red-700">专业的企业公章制作工具，支持高质量PNG导出</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 配置面板 */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center mb-6">
              <Settings className="h-6 w-6 text-red-600 mr-2" />
              <h2 className="text-2xl font-bold text-gray-800">公章配置</h2>
            </div>

            <div className="space-y-6">
              {/* 公司名称 */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  企业名称 *
                </label>
                <input
                  type="text"
                  value={config.companyName}
                  onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                  placeholder="请输入完整企业名称"
                />
              </div>

              {/* 是否包含编码 */}
              <div>
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={config.includeCode}
                    onChange={(e) => setConfig({ ...config, includeCode: e.target.checked })}
                    className="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500"
                  />
                  <span className="text-sm font-semibold text-gray-700">添加公章编码</span>
                </label>
              </div>

              {/* 公章编码 */}
              {config.includeCode && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    公章编码（13位数字）
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={config.sealCode}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 13);
                        setConfig({ ...config, sealCode: value });
                      }}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                      placeholder="请输入13位数字编码"
                      maxLength={13}
                    />
                    <button
                      onClick={generateRandomCode}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg transition-colors text-sm font-medium"
                    >
                      随机生成
                    </button>
                  </div>
                </div>
              )}

              {/* 公安备案编号 */}
              <div>
                <label className="flex items-center space-x-3 mb-2">
                  <input
                    type="checkbox"
                    checked={config.includePoliceCode}
                    onChange={(e) => setConfig({ ...config, includePoliceCode: e.target.checked })}
                    className="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500"
                  />
                  <span className="text-sm font-semibold text-gray-700">添加公安备案编号</span>
                </label>
                {config.includePoliceCode && (
                  <input
                    type="text"
                    value={config.policeCode}
                    onChange={(e) => setConfig({ ...config, policeCode: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                    placeholder="请输入公安备案编号"
                  />
                )}
              </div>

              {/* 样式设置 */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">样式参数</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      字体大小: {config.fontSize}px
                    </label>
                    <input
                      type="range"
                      min="12"
                      max="24"
                      value={config.fontSize}
                      onChange={(e) => setConfig({ ...config, fontSize: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      边框宽度: {config.borderWidth}px
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="6"
                      value={config.borderWidth}
                      onChange={(e) => setConfig({ ...config, borderWidth: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      公章大小: {config.outerRadius}px
                    </label>
                    <input
                      type="range"
                      min="60"
                      max="100"
                      value={config.outerRadius}
                      onChange={(e) => setConfig({ ...config, outerRadius: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      五角星大小: {config.starSize}px
                    </label>
                    <input
                      type="range"
                      min="15"
                      max="30"
                      value={config.starSize}
                      onChange={(e) => setConfig({ ...config, starSize: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>

                {/* 特效选项 */}
                <div className="mt-6">
                  <h4 className="text-md font-semibold text-gray-800 mb-3">真实效果</h4>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={config.weatheringEffect}
                        onChange={(e) => setConfig({ ...config, weatheringEffect: e.target.checked })}
                        className="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500"
                      />
                      <span className="text-sm font-medium text-gray-700">随机淡化效果</span>
                    </label>

                    {config.weatheringEffect && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          淡化强度: {config.weatheringIntensity}%
                        </label>
                        <input
                          type="range"
                          min="10"
                          max="60"
                          value={config.weatheringIntensity}
                          onChange={(e) => setConfig({ ...config, weatheringIntensity: parseInt(e.target.value) })}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          模拟真实盖章时的墨水不均匀效果
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 输出选项 */}
                <div className="mt-6">
                  <h4 className="text-md font-semibold text-gray-800 mb-3">输出选项</h4>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={config.transparentBackground}
                      onChange={(e) => setConfig({ ...config, transparentBackground: e.target.checked })}
                      className="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500"
                    />
                    <span className="text-sm font-medium text-gray-700">透明背景（PNG格式）</span>
                  </label>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-4 pt-6">
                <button
                  onClick={exportPNG}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="h-5 w-5" />
                  导出PNG图片
                </button>
                <button
                  onClick={resetConfig}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
                >
                  <RotateCcw className="h-5 w-5" />
                  重置
                </button>
              </div>
            </div>
          </div>

          {/* 预览面板 */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center mb-6">
              <Eye className="h-6 w-6 text-red-600 mr-2" />
              <h2 className="text-2xl font-bold text-gray-800">实时预览</h2>
            </div>

            <div className="flex justify-center">
              <div className="bg-gray-50 p-8 rounded-xl border-2 border-dashed border-gray-300">
                <canvas
                  ref={canvasRef}
                  width={200}
                  height={200}
                  className="border rounded-lg shadow-lg bg-white"
                />
              </div>
            </div>

            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <h3 className="font-semibold text-amber-800 mb-2">中国公章标准</h3>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• 圆形结构，五角星居中（符合国家标准）</li>
                <li>• 企业名称：上半圆弧从左到右排列</li>
                <li>• 统一社会信用代码：下半圆弧独立显示</li>
                <li>• 简化宋体字体，红色印章标准色</li>
                <li>• 随机淡化效果：模拟真实盖章墨水不均</li>
                <li>• 支持透明背景PNG导出</li>
              </ul>
              <p className="text-xs text-amber-600 mt-2">
                * 个体户公章通常只需企业名称，编码为可选项<br />
                * 淡化效果让公章看起来更自然真实
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600">
          <p>请勿非法使用，仅作为web技术学习</p>
        </div>
      </div>
    </div>
  );
}

export default App;