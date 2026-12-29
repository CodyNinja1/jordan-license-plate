function plateId(plate)
{
    if (plate.indexOf("-") == -1)
    {
        return plate.substr(0, 2);
    }
    return plate.split("-")[0].substr(0, 2);
}

function plateRest(plate)
{
    if (plate.indexOf("-") == -1)
    {
        return plate.substr(2);
    }
    return plate.split("-")[1].substr(0, 5);
}

// returns font size that makes a text's width fit a width
function fitTextToWidth(text, font, width, ctx)
{
    ctx.font = "32px " + font;
    let measurments = ctx.measureText(text);
    return 32 * width / measurments.width;
}

// returns font size that makes a text's width fit a width
function fitTextToHeight(text, font, height, ctx)
{
    ctx.font = "32px " + font;
    const metrics = ctx.measureText(text);
    const ascent = metrics.actualBoundingBoxAscent;
    const descent = metrics.actualBoundingBoxDescent;
    realHeight = ascent + descent;
    return 32 * height / realHeight;
}

function plateToBgColor(plate)
{
    let id = plateId(plate);
    if (/^[0-9]+$/.test(id))
    {
        if (id >= 50 && id <= 70) 
        {
            return "green";
        }
        else if (id == 71)
        {
            return "yellow";
        }
        return "white";
    }
    else if (id.toLowerCase() == "tm")
    {
        return "darkblue";
    }
    else if (["pm", "pr", "jc", "gv", "aq"].indexOf(id.toLowerCase()) != -1)
    {
        return "red";
    }
    else if (id.toLowerCase() == "cd")
    {
        return "yellow";
    }
    return "white";
}

function plateToFgColor(plate)
{
    const id = plateId(plate);
    if (/^[0-9]+$/.test(id))
    {
        return id == 70 ? "yellow" : "black";
    }
    else if (id.toLowerCase() == "tm")
    {
        return "white";
    }
    else if (["pm", "pr", "jc", "gv", "aq"].indexOf(id.toLowerCase()) != -1)
    {
        return "white";
    }
    else if (id.toLowerCase() == "cd")
    {
        return "black";
    }
    return "black";
}

// returns top to bottom
function plateToStripContents(plate)
{
    let id = plateId(plate);
    if (/^[0-9]+$/.test(id))
    {
        if (id == 71)
        {
            return ["الاردن", "TRL", "JORDAN"];
        }
        else if (id == 90)
        {
            return ["الجيش", "ARMY"];
        }
        else if (id == 95)
        {
            return ["الدفاع", "المدني"];
        }
        else if (id == 96)
        {
            return ["قوات", "الدرك"];
        }
        else if (id == 99)
        {
            return ["الامن", "العام"];
        }
        return ["الاردن", "JORDAN"];
    }
    else if (id.toLowerCase() == "tm")
    {
        return ["الاردن", "مؤقت", "JORDAN"];
    }
    else if (["pm", "pr", "jc", "gv", "aq", "cd"].indexOf(id.toLowerCase()) != -1)
    {
        // i genuiunely cannot be bothered to do this properly
        return ["الاردن", ["مجلس الوزراء", "مجلس النواب", "مجلس قضائي", "حكومي", "سلطة العقبة", "دبلوماسي"][["pm", "pr", "jc", "gv", "aq", "cd"].indexOf(id.toLowerCase())], "JORDAN"];
    }
    return ["الاردن", "JORDAN"];
}

function cleanupPlate(plate)
{
    let id = plateId(plate);
    if (id < 10)
    {
        id = " " + id;
    }

    let rest = plateRest(plate);
    if (rest.length === 4)
    {
        rest = " " + rest;
    }
    else if (rest.length === 3)
    {
        rest = " " + rest + " ";
    }
    else if (rest.length === 2)
    {
        rest = "  " + rest + " ";
    }
    else if (rest.length === 1)
    {
        rest = "  " + rest + "  ";
    }

    return (id + "-" + rest).toUpperCase();
}

function drawPlate(plate, scale, wide = false)
{
    plate = cleanupPlate(plate);

    const canvases = document.getElementById("canvases");
    const canvas = document.createElement("canvas");
    canvas.width = wide ? 335 * scale : 550 * scale;
    canvas.height = wide ? 155 * scale : 110 * scale;
    const li = document.createElement("li");
    li.append(canvas);
    canvases.append(li);
    const ctx = canvas.getContext("2d");
    
    const w = canvas.width;
    const h = canvas.height;

    let stripBg = plateToBgColor(plate);
    let stripFg = plateToFgColor(plate);

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, w, h);

    // border
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.roundRect(1 * scale, 1 * scale, w - 2 * scale, h - 2 * scale, 10 * scale);
    ctx.stroke();

    // strip background
    ctx.fillStyle = stripBg;
    ctx.beginPath();
    ctx.roundRect(3 * scale, 3 * scale, w / (wide ? 4.5 : 6), h - 6 * scale, [8 * scale, 0, 0, 8 * scale]);
    ctx.fill();

    // the strip
    let stripWidth = w / (wide ? 4.5 : 6) - 3 * scale;
    let stripHeight = h - 6 * scale - 3 * scale;

    ctx.fillStyle = stripFg;
    ctx.textBaseline = "bottom";
    let stripContents = plateToStripContents(plate);
    
    const margin = 3 * scale;
    const availableWidth = stripWidth - margin * 2;
    const availableHeight = stripHeight - margin * 2;
    const count = stripContents.length;

    const middleLineWidthFactor = 0.6;

    const getLineWidth = (index) =>
        count === 3 && index === 1 ? availableWidth * middleLineWidthFactor : availableWidth;

    const measured = stripContents.map((line, index) => {
        const maxWidth = getLineWidth(index);
        const fontSize = fitTextToWidth(line, "sans-serif", maxWidth, ctx);
        ctx.font = `${fontSize}px sans-serif`;
        const metrics = ctx.measureText(line);
        const ascent = metrics.actualBoundingBoxAscent ?? fontSize * 0.8;
        const descent = metrics.actualBoundingBoxDescent ?? fontSize * 0.2;
        return { line, index, maxWidth, fontSize, height: ascent + descent };
    });

    const heightSum = measured.reduce((sum, m) => sum + m.height, 0);

    const gaps = Math.max(count - 1, 0);
    let scaleFactor = 1;
    let padding = 0;

    if (count > 0) 
    {
        if (heightSum <= availableHeight) 
        {
            padding = gaps > 0 ? (availableHeight - heightSum) / gaps : 0;
        } else 
        {
            scaleFactor = availableHeight / heightSum;
            padding = 0;
        }
    }

    const prevBaseline = ctx.textBaseline;
    ctx.textBaseline = "top";

    let y = margin + 4 * scale;

    for (const item of measured) 
    {
        const fontSize = item.fontSize * scaleFactor;
        ctx.font = `${fontSize}px sans-serif`;

        let height = item.height;
        if (scaleFactor < 1) 
        {
            fontSize = Math.min(
                fontSize,
                fitTextToWidth(item.line, "sans-serif", item.maxWidth, ctx)
            );
            ctx.font = `${fontSize}px sans-serif`;
            const metrics = ctx.measureText(item.line);
            const ascent = metrics.actualBoundingBoxAscent;
            const descent = metrics.actualBoundingBoxDescent;
            height = ascent + descent;
        }
        const x =
                count === 3 && item.index === 1
                ? margin * 1.8 + (availableWidth - item.maxWidth) * middleLineWidthFactor
                : margin * 1.8;

        ctx.fillText(item.line, x, y);
        y += height + padding;
    }

    ctx.textBaseline = prevBaseline;

    // the plate
    let id = plate.split("-")[0];
    let rest = plate.split("-")[1];

    if (wide)
    {
        id = id.trim();
        rest = rest.trim();
    }

    ctx.fillStyle = "black";
    ctx.font = (fitTextToWidth("WW-88888", "UKNumberPlate", w - stripWidth - 3 * scale, ctx) * (wide ? 1.3 : 1)) + "px UKNumberPlate";
    const metrics = ctx.measureText("WW-88888");
    const ascent = metrics.actualBoundingBoxAscent;
    const descent = metrics.actualBoundingBoxDescent;
    let plateHeight = ascent + descent;
    const idMetrics = ctx.measureText(id);
    const restMetrics = ctx.measureText(rest);
    let idWidth = idMetrics.width;
    let restWidth = restMetrics.width;
    
    if (!wide)
    {
        ctx.letterSpacing = (-6 * scale) + "px";

        // id
        ctx.fillText(id, stripWidth + 7 * scale, ((stripHeight + 7 * scale) - plateHeight) / 2 + plateHeight);
 
        // dash
        ctx.fillRect(stripWidth + 7 * scale + 115 * scale, h / 2 - 5 * scale, 15 * scale, 10 * scale);
        
        // rest
        ctx.letterSpacing = "0px";
        ctx.fillText(rest, stripWidth + 7 * scale + 135 * scale, ((stripHeight + 7 * scale) - plateHeight) / 2 + plateHeight);
    }
    else
    {
        ctx.letterSpacing = (-4 * scale) + "px";

        // id
        ctx.fillText(id, stripWidth + 3 * scale + (w - stripWidth - 6 * scale - idWidth) / 2, 16 * scale + plateHeight);

        // rest
        ctx.letterSpacing = "0px";
        ctx.fillText(rest, stripWidth + 3 * scale + (w - stripWidth - 6 * scale - restWidth) / 2, h - 16 * scale);
    }

    return canvas;
}

function addPlate(wide = false)
{
    const plate = document.getElementById("plate").value;
    const canvas = drawPlate(plate, 1, wide);
    // canvas.width /= 10;
    // canvas.height /= 10;
}