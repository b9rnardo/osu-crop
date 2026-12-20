// ==UserScript==
// @name         osu! crop
// @namespace    https://osu.ppy.sh/
// @version      4.0.1
// @description  Crop and preview osu! avatars and profile covers, including animated GIFs.
// @match        https://osu.ppy.sh/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/omggif/omggif.js
  var require_omggif = __commonJS({
    "node_modules/omggif/omggif.js"(exports) {
      "use strict";
      function GifWriter2(buf, width, height, gopts) {
        var p = 0;
        var gopts = gopts === void 0 ? {} : gopts;
        var loop_count = gopts.loop === void 0 ? null : gopts.loop;
        var global_palette = gopts.palette === void 0 ? null : gopts.palette;
        if (width <= 0 || height <= 0 || width > 65535 || height > 65535)
          throw new Error("Width/Height invalid.");
        function check_palette_and_num_colors(palette) {
          var num_colors = palette.length;
          if (num_colors < 2 || num_colors > 256 || num_colors & num_colors - 1) {
            throw new Error(
              "Invalid code/color length, must be power of 2 and 2 .. 256."
            );
          }
          return num_colors;
        }
        buf[p++] = 71;
        buf[p++] = 73;
        buf[p++] = 70;
        buf[p++] = 56;
        buf[p++] = 57;
        buf[p++] = 97;
        var gp_num_colors_pow2 = 0;
        var background = 0;
        if (global_palette !== null) {
          var gp_num_colors = check_palette_and_num_colors(global_palette);
          while (gp_num_colors >>= 1) ++gp_num_colors_pow2;
          gp_num_colors = 1 << gp_num_colors_pow2;
          --gp_num_colors_pow2;
          if (gopts.background !== void 0) {
            background = gopts.background;
            if (background >= gp_num_colors)
              throw new Error("Background index out of range.");
            if (background === 0)
              throw new Error("Background index explicitly passed as 0.");
          }
        }
        buf[p++] = width & 255;
        buf[p++] = width >> 8 & 255;
        buf[p++] = height & 255;
        buf[p++] = height >> 8 & 255;
        buf[p++] = (global_palette !== null ? 128 : 0) | // Global Color Table Flag.
        gp_num_colors_pow2;
        buf[p++] = background;
        buf[p++] = 0;
        if (global_palette !== null) {
          for (var i = 0, il = global_palette.length; i < il; ++i) {
            var rgb = global_palette[i];
            buf[p++] = rgb >> 16 & 255;
            buf[p++] = rgb >> 8 & 255;
            buf[p++] = rgb & 255;
          }
        }
        if (loop_count !== null) {
          if (loop_count < 0 || loop_count > 65535)
            throw new Error("Loop count invalid.");
          buf[p++] = 33;
          buf[p++] = 255;
          buf[p++] = 11;
          buf[p++] = 78;
          buf[p++] = 69;
          buf[p++] = 84;
          buf[p++] = 83;
          buf[p++] = 67;
          buf[p++] = 65;
          buf[p++] = 80;
          buf[p++] = 69;
          buf[p++] = 50;
          buf[p++] = 46;
          buf[p++] = 48;
          buf[p++] = 3;
          buf[p++] = 1;
          buf[p++] = loop_count & 255;
          buf[p++] = loop_count >> 8 & 255;
          buf[p++] = 0;
        }
        var ended = false;
        this.addFrame = function(x, y, w, h, indexed_pixels, opts) {
          if (ended === true) {
            --p;
            ended = false;
          }
          opts = opts === void 0 ? {} : opts;
          if (x < 0 || y < 0 || x > 65535 || y > 65535)
            throw new Error("x/y invalid.");
          if (w <= 0 || h <= 0 || w > 65535 || h > 65535)
            throw new Error("Width/Height invalid.");
          if (indexed_pixels.length < w * h)
            throw new Error("Not enough pixels for the frame size.");
          var using_local_palette = true;
          var palette = opts.palette;
          if (palette === void 0 || palette === null) {
            using_local_palette = false;
            palette = global_palette;
          }
          if (palette === void 0 || palette === null)
            throw new Error("Must supply either a local or global palette.");
          var num_colors = check_palette_and_num_colors(palette);
          var min_code_size = 0;
          while (num_colors >>= 1) ++min_code_size;
          num_colors = 1 << min_code_size;
          var delay = opts.delay === void 0 ? 0 : opts.delay;
          var disposal = opts.disposal === void 0 ? 0 : opts.disposal;
          if (disposal < 0 || disposal > 3)
            throw new Error("Disposal out of range.");
          var use_transparency = false;
          var transparent_index = 0;
          if (opts.transparent !== void 0 && opts.transparent !== null) {
            use_transparency = true;
            transparent_index = opts.transparent;
            if (transparent_index < 0 || transparent_index >= num_colors)
              throw new Error("Transparent color index.");
          }
          if (disposal !== 0 || use_transparency || delay !== 0) {
            buf[p++] = 33;
            buf[p++] = 249;
            buf[p++] = 4;
            buf[p++] = disposal << 2 | (use_transparency === true ? 1 : 0);
            buf[p++] = delay & 255;
            buf[p++] = delay >> 8 & 255;
            buf[p++] = transparent_index;
            buf[p++] = 0;
          }
          buf[p++] = 44;
          buf[p++] = x & 255;
          buf[p++] = x >> 8 & 255;
          buf[p++] = y & 255;
          buf[p++] = y >> 8 & 255;
          buf[p++] = w & 255;
          buf[p++] = w >> 8 & 255;
          buf[p++] = h & 255;
          buf[p++] = h >> 8 & 255;
          buf[p++] = using_local_palette === true ? 128 | min_code_size - 1 : 0;
          if (using_local_palette === true) {
            for (var i2 = 0, il2 = palette.length; i2 < il2; ++i2) {
              var rgb2 = palette[i2];
              buf[p++] = rgb2 >> 16 & 255;
              buf[p++] = rgb2 >> 8 & 255;
              buf[p++] = rgb2 & 255;
            }
          }
          p = GifWriterOutputLZWCodeStream(
            buf,
            p,
            min_code_size < 2 ? 2 : min_code_size,
            indexed_pixels
          );
          return p;
        };
        this.end = function() {
          if (ended === false) {
            buf[p++] = 59;
            ended = true;
          }
          return p;
        };
        this.getOutputBuffer = function() {
          return buf;
        };
        this.setOutputBuffer = function(v) {
          buf = v;
        };
        this.getOutputBufferPosition = function() {
          return p;
        };
        this.setOutputBufferPosition = function(v) {
          p = v;
        };
      }
      function GifWriterOutputLZWCodeStream(buf, p, min_code_size, index_stream) {
        buf[p++] = min_code_size;
        var cur_subblock = p++;
        var clear_code = 1 << min_code_size;
        var code_mask = clear_code - 1;
        var eoi_code = clear_code + 1;
        var next_code = eoi_code + 1;
        var cur_code_size = min_code_size + 1;
        var cur_shift = 0;
        var cur = 0;
        function emit_bytes_to_buffer(bit_block_size) {
          while (cur_shift >= bit_block_size) {
            buf[p++] = cur & 255;
            cur >>= 8;
            cur_shift -= 8;
            if (p === cur_subblock + 256) {
              buf[cur_subblock] = 255;
              cur_subblock = p++;
            }
          }
        }
        function emit_code(c) {
          cur |= c << cur_shift;
          cur_shift += cur_code_size;
          emit_bytes_to_buffer(8);
        }
        var ib_code = index_stream[0] & code_mask;
        var code_table = {};
        emit_code(clear_code);
        for (var i = 1, il = index_stream.length; i < il; ++i) {
          var k = index_stream[i] & code_mask;
          var cur_key = ib_code << 8 | k;
          var cur_code = code_table[cur_key];
          if (cur_code === void 0) {
            cur |= ib_code << cur_shift;
            cur_shift += cur_code_size;
            while (cur_shift >= 8) {
              buf[p++] = cur & 255;
              cur >>= 8;
              cur_shift -= 8;
              if (p === cur_subblock + 256) {
                buf[cur_subblock] = 255;
                cur_subblock = p++;
              }
            }
            if (next_code === 4096) {
              emit_code(clear_code);
              next_code = eoi_code + 1;
              cur_code_size = min_code_size + 1;
              code_table = {};
            } else {
              if (next_code >= 1 << cur_code_size) ++cur_code_size;
              code_table[cur_key] = next_code++;
            }
            ib_code = k;
          } else {
            ib_code = cur_code;
          }
        }
        emit_code(ib_code);
        emit_code(eoi_code);
        emit_bytes_to_buffer(1);
        if (cur_subblock + 1 === p) {
          buf[cur_subblock] = 0;
        } else {
          buf[cur_subblock] = p - cur_subblock - 1;
          buf[p++] = 0;
        }
        return p;
      }
      function GifReader2(buf) {
        var p = 0;
        if (buf[p++] !== 71 || buf[p++] !== 73 || buf[p++] !== 70 || buf[p++] !== 56 || (buf[p++] + 1 & 253) !== 56 || buf[p++] !== 97) {
          throw new Error("Invalid GIF 87a/89a header.");
        }
        var width = buf[p++] | buf[p++] << 8;
        var height = buf[p++] | buf[p++] << 8;
        var pf0 = buf[p++];
        var global_palette_flag = pf0 >> 7;
        var num_global_colors_pow2 = pf0 & 7;
        var num_global_colors = 1 << num_global_colors_pow2 + 1;
        var background = buf[p++];
        buf[p++];
        var global_palette_offset = null;
        var global_palette_size = null;
        if (global_palette_flag) {
          global_palette_offset = p;
          global_palette_size = num_global_colors;
          p += num_global_colors * 3;
        }
        var no_eof = true;
        var frames = [];
        var delay = 0;
        var transparent_index = null;
        var disposal = 0;
        var loop_count = null;
        this.width = width;
        this.height = height;
        while (no_eof && p < buf.length) {
          switch (buf[p++]) {
            case 33:
              switch (buf[p++]) {
                case 255:
                  if (buf[p] !== 11 || // 21 FF already read, check block size.
                  // NETSCAPE2.0
                  buf[p + 1] == 78 && buf[p + 2] == 69 && buf[p + 3] == 84 && buf[p + 4] == 83 && buf[p + 5] == 67 && buf[p + 6] == 65 && buf[p + 7] == 80 && buf[p + 8] == 69 && buf[p + 9] == 50 && buf[p + 10] == 46 && buf[p + 11] == 48 && // Sub-block
                  buf[p + 12] == 3 && buf[p + 13] == 1 && buf[p + 16] == 0) {
                    p += 14;
                    loop_count = buf[p++] | buf[p++] << 8;
                    p++;
                  } else {
                    p += 12;
                    while (true) {
                      var block_size = buf[p++];
                      if (!(block_size >= 0)) throw Error("Invalid block size");
                      if (block_size === 0) break;
                      p += block_size;
                    }
                  }
                  break;
                case 249:
                  if (buf[p++] !== 4 || buf[p + 4] !== 0)
                    throw new Error("Invalid graphics extension block.");
                  var pf1 = buf[p++];
                  delay = buf[p++] | buf[p++] << 8;
                  transparent_index = buf[p++];
                  if ((pf1 & 1) === 0) transparent_index = null;
                  disposal = pf1 >> 2 & 7;
                  p++;
                  break;
                case 254:
                  while (true) {
                    var block_size = buf[p++];
                    if (!(block_size >= 0)) throw Error("Invalid block size");
                    if (block_size === 0) break;
                    p += block_size;
                  }
                  break;
                default:
                  throw new Error(
                    "Unknown graphic control label: 0x" + buf[p - 1].toString(16)
                  );
              }
              break;
            case 44:
              var x = buf[p++] | buf[p++] << 8;
              var y = buf[p++] | buf[p++] << 8;
              var w = buf[p++] | buf[p++] << 8;
              var h = buf[p++] | buf[p++] << 8;
              var pf2 = buf[p++];
              var local_palette_flag = pf2 >> 7;
              var interlace_flag = pf2 >> 6 & 1;
              var num_local_colors_pow2 = pf2 & 7;
              var num_local_colors = 1 << num_local_colors_pow2 + 1;
              var palette_offset = global_palette_offset;
              var palette_size = global_palette_size;
              var has_local_palette = false;
              if (local_palette_flag) {
                var has_local_palette = true;
                palette_offset = p;
                palette_size = num_local_colors;
                p += num_local_colors * 3;
              }
              var data_offset = p;
              p++;
              while (true) {
                var block_size = buf[p++];
                if (!(block_size >= 0)) throw Error("Invalid block size");
                if (block_size === 0) break;
                p += block_size;
              }
              frames.push({
                x,
                y,
                width: w,
                height: h,
                has_local_palette,
                palette_offset,
                palette_size,
                data_offset,
                data_length: p - data_offset,
                transparent_index,
                interlaced: !!interlace_flag,
                delay,
                disposal
              });
              delay = disposal = 0;
              transparent_index = null;
              break;
            case 59:
              no_eof = false;
              break;
            default:
              throw new Error("Unknown gif block: 0x" + buf[p - 1].toString(16));
              break;
          }
        }
        this.numFrames = function() {
          return frames.length;
        };
        this.loopCount = function() {
          return loop_count;
        };
        this.frameInfo = function(frame_num) {
          if (frame_num < 0 || frame_num >= frames.length)
            throw new Error("Frame index out of range.");
          return frames[frame_num];
        };
        this.decodeAndBlitFrameBGRA = function(frame_num, pixels) {
          var frame = this.frameInfo(frame_num);
          var num_pixels = frame.width * frame.height;
          var index_stream = new Uint8Array(num_pixels);
          GifReaderLZWOutputIndexStream(
            buf,
            frame.data_offset,
            index_stream,
            num_pixels
          );
          var palette_offset2 = frame.palette_offset;
          var trans = frame.transparent_index;
          if (trans === null) trans = 256;
          var framewidth = frame.width;
          var framestride = width - framewidth;
          var xleft = framewidth;
          var opbeg = (frame.y * width + frame.x) * 4;
          var opend = ((frame.y + frame.height) * width + frame.x) * 4;
          var op = opbeg;
          var scanstride = framestride * 4;
          if (frame.interlaced === true) {
            scanstride += width * 4 * 7;
          }
          var interlaceskip = 8;
          for (var i = 0, il = index_stream.length; i < il; ++i) {
            var index = index_stream[i];
            if (xleft === 0) {
              op += scanstride;
              xleft = framewidth;
              if (op >= opend) {
                scanstride = framestride * 4 + width * 4 * (interlaceskip - 1);
                op = opbeg + (framewidth + framestride) * (interlaceskip << 1);
                interlaceskip >>= 1;
              }
            }
            if (index === trans) {
              op += 4;
            } else {
              var r = buf[palette_offset2 + index * 3];
              var g = buf[palette_offset2 + index * 3 + 1];
              var b = buf[palette_offset2 + index * 3 + 2];
              pixels[op++] = b;
              pixels[op++] = g;
              pixels[op++] = r;
              pixels[op++] = 255;
            }
            --xleft;
          }
        };
        this.decodeAndBlitFrameRGBA = function(frame_num, pixels) {
          var frame = this.frameInfo(frame_num);
          var num_pixels = frame.width * frame.height;
          var index_stream = new Uint8Array(num_pixels);
          GifReaderLZWOutputIndexStream(
            buf,
            frame.data_offset,
            index_stream,
            num_pixels
          );
          var palette_offset2 = frame.palette_offset;
          var trans = frame.transparent_index;
          if (trans === null) trans = 256;
          var framewidth = frame.width;
          var framestride = width - framewidth;
          var xleft = framewidth;
          var opbeg = (frame.y * width + frame.x) * 4;
          var opend = ((frame.y + frame.height) * width + frame.x) * 4;
          var op = opbeg;
          var scanstride = framestride * 4;
          if (frame.interlaced === true) {
            scanstride += width * 4 * 7;
          }
          var interlaceskip = 8;
          for (var i = 0, il = index_stream.length; i < il; ++i) {
            var index = index_stream[i];
            if (xleft === 0) {
              op += scanstride;
              xleft = framewidth;
              if (op >= opend) {
                scanstride = framestride * 4 + width * 4 * (interlaceskip - 1);
                op = opbeg + (framewidth + framestride) * (interlaceskip << 1);
                interlaceskip >>= 1;
              }
            }
            if (index === trans) {
              op += 4;
            } else {
              var r = buf[palette_offset2 + index * 3];
              var g = buf[palette_offset2 + index * 3 + 1];
              var b = buf[palette_offset2 + index * 3 + 2];
              pixels[op++] = r;
              pixels[op++] = g;
              pixels[op++] = b;
              pixels[op++] = 255;
            }
            --xleft;
          }
        };
      }
      function GifReaderLZWOutputIndexStream(code_stream, p, output, output_length) {
        var min_code_size = code_stream[p++];
        var clear_code = 1 << min_code_size;
        var eoi_code = clear_code + 1;
        var next_code = eoi_code + 1;
        var cur_code_size = min_code_size + 1;
        var code_mask = (1 << cur_code_size) - 1;
        var cur_shift = 0;
        var cur = 0;
        var op = 0;
        var subblock_size = code_stream[p++];
        var code_table = new Int32Array(4096);
        var prev_code = null;
        while (true) {
          while (cur_shift < 16) {
            if (subblock_size === 0) break;
            cur |= code_stream[p++] << cur_shift;
            cur_shift += 8;
            if (subblock_size === 1) {
              subblock_size = code_stream[p++];
            } else {
              --subblock_size;
            }
          }
          if (cur_shift < cur_code_size)
            break;
          var code = cur & code_mask;
          cur >>= cur_code_size;
          cur_shift -= cur_code_size;
          if (code === clear_code) {
            next_code = eoi_code + 1;
            cur_code_size = min_code_size + 1;
            code_mask = (1 << cur_code_size) - 1;
            prev_code = null;
            continue;
          } else if (code === eoi_code) {
            break;
          }
          if (code > next_code || code === next_code && prev_code === null) throw Error("Invalid GIF dictionary");
          var chase_code = code < next_code ? code : prev_code;
          var chase_length = 0;
          var chase = chase_code;
          while (chase > clear_code) {
            chase = code_table[chase] >> 8;
            ++chase_length;
          }
          var k = chase;
          var op_end = op + chase_length + (chase_code !== code ? 1 : 0);
          if (op_end > output_length) {
            throw Error("Invalid GIF pixels");
            return;
          }
          output[op++] = k;
          op += chase_length;
          var b = op;
          if (chase_code !== code)
            output[op++] = k;
          chase = chase_code;
          while (chase_length--) {
            chase = code_table[chase];
            output[--b] = chase & 255;
            chase >>= 8;
          }
          if (prev_code !== null && next_code < 4096) {
            code_table[next_code++] = prev_code << 8 | k;
            if (next_code >= code_mask + 1 && cur_code_size < 12) {
              ++cur_code_size;
              code_mask = code_mask << 1 | 1;
            }
          }
          prev_code = code;
        }
        if (op !== output_length) {
          throw Error("Invalid GIF pixels");
        }
        return output;
      }
      try {
        exports.GifWriter = GifWriter2;
        exports.GifReader = GifReader2;
      } catch (e) {
      }
    }
  });

  // node_modules/gifenc/dist/gifenc.js
  var require_gifenc = __commonJS({
    "node_modules/gifenc/dist/gifenc.js"(exports) {
      var __defProp2 = Object.defineProperty;
      var __markAsModule = (target) => __defProp2(target, "__esModule", { value: true });
      var __export = (target, all) => {
        for (var name in all)
          __defProp2(target, name, { get: all[name], enumerable: true });
      };
      __markAsModule(exports);
      __export(exports, {
        GIFEncoder: () => GIFEncoder,
        applyPalette: () => applyPalette2,
        default: () => src_default,
        nearestColor: () => nearestColor,
        nearestColorIndex: () => nearestColorIndex,
        nearestColorIndexWithDistance: () => nearestColorIndexWithDistance,
        prequantize: () => prequantize,
        quantize: () => quantize2,
        snapColorsToPalette: () => snapColorsToPalette
      });
      var constants_default = {
        signature: "GIF",
        version: "89a",
        trailer: 59,
        extensionIntroducer: 33,
        applicationExtensionLabel: 255,
        graphicControlExtensionLabel: 249,
        imageSeparator: 44,
        signatureSize: 3,
        versionSize: 3,
        globalColorTableFlagMask: 128,
        colorResolutionMask: 112,
        sortFlagMask: 8,
        globalColorTableSizeMask: 7,
        applicationIdentifierSize: 8,
        applicationAuthCodeSize: 3,
        disposalMethodMask: 28,
        userInputFlagMask: 2,
        transparentColorFlagMask: 1,
        localColorTableFlagMask: 128,
        interlaceFlagMask: 64,
        idSortFlagMask: 32,
        localColorTableSizeMask: 7
      };
      function createStream(initialCapacity = 256) {
        let cursor = 0;
        let contents = new Uint8Array(initialCapacity);
        return {
          get buffer() {
            return contents.buffer;
          },
          reset() {
            cursor = 0;
          },
          bytesView() {
            return contents.subarray(0, cursor);
          },
          bytes() {
            return contents.slice(0, cursor);
          },
          writeByte(byte) {
            expand(cursor + 1);
            contents[cursor] = byte;
            cursor++;
          },
          writeBytes(data, offset = 0, byteLength = data.length) {
            expand(cursor + byteLength);
            for (let i = 0; i < byteLength; i++) {
              contents[cursor++] = data[i + offset];
            }
          },
          writeBytesView(data, offset = 0, byteLength = data.byteLength) {
            expand(cursor + byteLength);
            contents.set(data.subarray(offset, offset + byteLength), cursor);
            cursor += byteLength;
          }
        };
        function expand(newCapacity) {
          var prevCapacity = contents.length;
          if (prevCapacity >= newCapacity)
            return;
          var CAPACITY_DOUBLING_MAX = 1024 * 1024;
          newCapacity = Math.max(newCapacity, prevCapacity * (prevCapacity < CAPACITY_DOUBLING_MAX ? 2 : 1.125) >>> 0);
          if (prevCapacity != 0)
            newCapacity = Math.max(newCapacity, 256);
          const oldContents = contents;
          contents = new Uint8Array(newCapacity);
          if (cursor > 0)
            contents.set(oldContents.subarray(0, cursor), 0);
        }
      }
      var BITS = 12;
      var DEFAULT_HSIZE = 5003;
      var MASKS = [
        0,
        1,
        3,
        7,
        15,
        31,
        63,
        127,
        255,
        511,
        1023,
        2047,
        4095,
        8191,
        16383,
        32767,
        65535
      ];
      function lzwEncode(width, height, pixels, colorDepth, outStream = createStream(512), accum = new Uint8Array(256), htab = new Int32Array(DEFAULT_HSIZE), codetab = new Int32Array(DEFAULT_HSIZE)) {
        const hsize = htab.length;
        const initCodeSize = Math.max(2, colorDepth);
        accum.fill(0);
        codetab.fill(0);
        htab.fill(-1);
        let cur_accum = 0;
        let cur_bits = 0;
        const init_bits = initCodeSize + 1;
        const g_init_bits = init_bits;
        let clear_flg = false;
        let n_bits = g_init_bits;
        let maxcode = (1 << n_bits) - 1;
        const ClearCode = 1 << init_bits - 1;
        const EOFCode = ClearCode + 1;
        let free_ent = ClearCode + 2;
        let a_count = 0;
        let ent = pixels[0];
        let hshift = 0;
        for (let fcode = hsize; fcode < 65536; fcode *= 2) {
          ++hshift;
        }
        hshift = 8 - hshift;
        outStream.writeByte(initCodeSize);
        output(ClearCode);
        const length = pixels.length;
        for (let idx = 1; idx < length; idx++) {
          next_block: {
            const c = pixels[idx];
            const fcode = (c << BITS) + ent;
            let i = c << hshift ^ ent;
            if (htab[i] === fcode) {
              ent = codetab[i];
              break next_block;
            }
            const disp = i === 0 ? 1 : hsize - i;
            while (htab[i] >= 0) {
              i -= disp;
              if (i < 0)
                i += hsize;
              if (htab[i] === fcode) {
                ent = codetab[i];
                break next_block;
              }
            }
            output(ent);
            ent = c;
            if (free_ent < 1 << BITS) {
              codetab[i] = free_ent++;
              htab[i] = fcode;
            } else {
              htab.fill(-1);
              free_ent = ClearCode + 2;
              clear_flg = true;
              output(ClearCode);
            }
          }
        }
        output(ent);
        output(EOFCode);
        outStream.writeByte(0);
        return outStream.bytesView();
        function output(code) {
          cur_accum &= MASKS[cur_bits];
          if (cur_bits > 0)
            cur_accum |= code << cur_bits;
          else
            cur_accum = code;
          cur_bits += n_bits;
          while (cur_bits >= 8) {
            accum[a_count++] = cur_accum & 255;
            if (a_count >= 254) {
              outStream.writeByte(a_count);
              outStream.writeBytesView(accum, 0, a_count);
              a_count = 0;
            }
            cur_accum >>= 8;
            cur_bits -= 8;
          }
          if (free_ent > maxcode || clear_flg) {
            if (clear_flg) {
              n_bits = g_init_bits;
              maxcode = (1 << n_bits) - 1;
              clear_flg = false;
            } else {
              ++n_bits;
              maxcode = n_bits === BITS ? 1 << n_bits : (1 << n_bits) - 1;
            }
          }
          if (code == EOFCode) {
            while (cur_bits > 0) {
              accum[a_count++] = cur_accum & 255;
              if (a_count >= 254) {
                outStream.writeByte(a_count);
                outStream.writeBytesView(accum, 0, a_count);
                a_count = 0;
              }
              cur_accum >>= 8;
              cur_bits -= 8;
            }
            if (a_count > 0) {
              outStream.writeByte(a_count);
              outStream.writeBytesView(accum, 0, a_count);
              a_count = 0;
            }
          }
        }
      }
      var lzwEncode_default = lzwEncode;
      function rgb888_to_rgb565(r, g, b) {
        return r << 8 & 63488 | g << 2 & 992 | b >> 3;
      }
      function rgba8888_to_rgba4444(r, g, b, a) {
        return r >> 4 | g & 240 | (b & 240) << 4 | (a & 240) << 8;
      }
      function rgb888_to_rgb444(r, g, b) {
        return r >> 4 << 8 | g & 240 | b >> 4;
      }
      function clamp2(value, min, max) {
        return value < min ? min : value > max ? max : value;
      }
      function sqr(value) {
        return value * value;
      }
      function find_nn(bins, idx, hasAlpha) {
        var nn = 0;
        var err = 1e100;
        const bin1 = bins[idx];
        const n1 = bin1.cnt;
        const wa = bin1.ac;
        const wr = bin1.rc;
        const wg = bin1.gc;
        const wb = bin1.bc;
        for (var i = bin1.fw; i != 0; i = bins[i].fw) {
          const bin = bins[i];
          const n2 = bin.cnt;
          const nerr2 = n1 * n2 / (n1 + n2);
          if (nerr2 >= err)
            continue;
          var nerr = 0;
          if (hasAlpha) {
            nerr += nerr2 * sqr(bin.ac - wa);
            if (nerr >= err)
              continue;
          }
          nerr += nerr2 * sqr(bin.rc - wr);
          if (nerr >= err)
            continue;
          nerr += nerr2 * sqr(bin.gc - wg);
          if (nerr >= err)
            continue;
          nerr += nerr2 * sqr(bin.bc - wb);
          if (nerr >= err)
            continue;
          err = nerr;
          nn = i;
        }
        bin1.err = err;
        bin1.nn = nn;
      }
      function create_bin() {
        return {
          ac: 0,
          rc: 0,
          gc: 0,
          bc: 0,
          cnt: 0,
          nn: 0,
          fw: 0,
          bk: 0,
          tm: 0,
          mtm: 0,
          err: 0
        };
      }
      function create_bin_list(data, format) {
        const bincount = format === "rgb444" ? 4096 : 65536;
        const bins = new Array(bincount);
        const size = data.length;
        if (format === "rgba4444") {
          for (let i = 0; i < size; ++i) {
            const color = data[i];
            const a = color >> 24 & 255;
            const b = color >> 16 & 255;
            const g = color >> 8 & 255;
            const r = color & 255;
            const index = rgba8888_to_rgba4444(r, g, b, a);
            let bin = index in bins ? bins[index] : bins[index] = create_bin();
            bin.rc += r;
            bin.gc += g;
            bin.bc += b;
            bin.ac += a;
            bin.cnt++;
          }
        } else if (format === "rgb444") {
          for (let i = 0; i < size; ++i) {
            const color = data[i];
            const b = color >> 16 & 255;
            const g = color >> 8 & 255;
            const r = color & 255;
            const index = rgb888_to_rgb444(r, g, b);
            let bin = index in bins ? bins[index] : bins[index] = create_bin();
            bin.rc += r;
            bin.gc += g;
            bin.bc += b;
            bin.cnt++;
          }
        } else {
          for (let i = 0; i < size; ++i) {
            const color = data[i];
            const b = color >> 16 & 255;
            const g = color >> 8 & 255;
            const r = color & 255;
            const index = rgb888_to_rgb565(r, g, b);
            let bin = index in bins ? bins[index] : bins[index] = create_bin();
            bin.rc += r;
            bin.gc += g;
            bin.bc += b;
            bin.cnt++;
          }
        }
        return bins;
      }
      function quantize2(rgba, maxColors, opts = {}) {
        const {
          format = "rgb565",
          clearAlpha = true,
          clearAlphaColor = 0,
          clearAlphaThreshold = 0,
          oneBitAlpha = false
        } = opts;
        if (!rgba || !rgba.buffer) {
          throw new Error("quantize() expected RGBA Uint8Array data");
        }
        if (!(rgba instanceof Uint8Array) && !(rgba instanceof Uint8ClampedArray)) {
          throw new Error("quantize() expected RGBA Uint8Array data");
        }
        const data = new Uint32Array(rgba.buffer);
        let useSqrt = opts.useSqrt !== false;
        const hasAlpha = format === "rgba4444";
        const bins = create_bin_list(data, format);
        const bincount = bins.length;
        const bincountMinusOne = bincount - 1;
        const heap = new Uint32Array(bincount + 1);
        var maxbins = 0;
        for (var i = 0; i < bincount; ++i) {
          const bin = bins[i];
          if (bin != null) {
            var d = 1 / bin.cnt;
            if (hasAlpha)
              bin.ac *= d;
            bin.rc *= d;
            bin.gc *= d;
            bin.bc *= d;
            bins[maxbins++] = bin;
          }
        }
        if (sqr(maxColors) / maxbins < 0.022) {
          useSqrt = false;
        }
        var i = 0;
        for (; i < maxbins - 1; ++i) {
          bins[i].fw = i + 1;
          bins[i + 1].bk = i;
          if (useSqrt)
            bins[i].cnt = Math.sqrt(bins[i].cnt);
        }
        if (useSqrt)
          bins[i].cnt = Math.sqrt(bins[i].cnt);
        var h, l, l2;
        for (i = 0; i < maxbins; ++i) {
          find_nn(bins, i, false);
          var err = bins[i].err;
          for (l = ++heap[0]; l > 1; l = l2) {
            l2 = l >> 1;
            if (bins[h = heap[l2]].err <= err)
              break;
            heap[l] = h;
          }
          heap[l] = i;
        }
        var extbins = maxbins - maxColors;
        for (i = 0; i < extbins; ) {
          var tb;
          for (; ; ) {
            var b1 = heap[1];
            tb = bins[b1];
            if (tb.tm >= tb.mtm && bins[tb.nn].mtm <= tb.tm)
              break;
            if (tb.mtm == bincountMinusOne)
              b1 = heap[1] = heap[heap[0]--];
            else {
              find_nn(bins, b1, false);
              tb.tm = i;
            }
            var err = bins[b1].err;
            for (l = 1; (l2 = l + l) <= heap[0]; l = l2) {
              if (l2 < heap[0] && bins[heap[l2]].err > bins[heap[l2 + 1]].err)
                l2++;
              if (err <= bins[h = heap[l2]].err)
                break;
              heap[l] = h;
            }
            heap[l] = b1;
          }
          var nb = bins[tb.nn];
          var n1 = tb.cnt;
          var n2 = nb.cnt;
          var d = 1 / (n1 + n2);
          if (hasAlpha)
            tb.ac = d * (n1 * tb.ac + n2 * nb.ac);
          tb.rc = d * (n1 * tb.rc + n2 * nb.rc);
          tb.gc = d * (n1 * tb.gc + n2 * nb.gc);
          tb.bc = d * (n1 * tb.bc + n2 * nb.bc);
          tb.cnt += nb.cnt;
          tb.mtm = ++i;
          bins[nb.bk].fw = nb.fw;
          bins[nb.fw].bk = nb.bk;
          nb.mtm = bincountMinusOne;
        }
        let palette = [];
        var k = 0;
        for (i = 0; ; ++k) {
          let r = clamp2(Math.round(bins[i].rc), 0, 255);
          let g = clamp2(Math.round(bins[i].gc), 0, 255);
          let b = clamp2(Math.round(bins[i].bc), 0, 255);
          let a = 255;
          if (hasAlpha) {
            a = clamp2(Math.round(bins[i].ac), 0, 255);
            if (oneBitAlpha) {
              const threshold = typeof oneBitAlpha === "number" ? oneBitAlpha : 127;
              a = a <= threshold ? 0 : 255;
            }
            if (clearAlpha && a <= clearAlphaThreshold) {
              r = g = b = clearAlphaColor;
              a = 0;
            }
          }
          const color = hasAlpha ? [r, g, b, a] : [r, g, b];
          const exists = existsInPalette(palette, color);
          if (!exists)
            palette.push(color);
          if ((i = bins[i].fw) == 0)
            break;
        }
        return palette;
      }
      function existsInPalette(palette, color) {
        for (let i = 0; i < palette.length; i++) {
          const p = palette[i];
          let matchesRGB = p[0] === color[0] && p[1] === color[1] && p[2] === color[2];
          let matchesAlpha = p.length >= 4 && color.length >= 4 ? p[3] === color[3] : true;
          if (matchesRGB && matchesAlpha)
            return true;
        }
        return false;
      }
      function euclideanDistanceSquared(a, b) {
        var sum = 0;
        var n;
        for (n = 0; n < a.length; n++) {
          const dx = a[n] - b[n];
          sum += dx * dx;
        }
        return sum;
      }
      function roundStep(byte, step) {
        return step > 1 ? Math.round(byte / step) * step : byte;
      }
      function prequantize(rgba, { roundRGB = 5, roundAlpha = 10, oneBitAlpha = null } = {}) {
        const data = new Uint32Array(rgba.buffer);
        for (let i = 0; i < data.length; i++) {
          const color = data[i];
          let a = color >> 24 & 255;
          let b = color >> 16 & 255;
          let g = color >> 8 & 255;
          let r = color & 255;
          a = roundStep(a, roundAlpha);
          if (oneBitAlpha) {
            const threshold = typeof oneBitAlpha === "number" ? oneBitAlpha : 127;
            a = a <= threshold ? 0 : 255;
          }
          r = roundStep(r, roundRGB);
          g = roundStep(g, roundRGB);
          b = roundStep(b, roundRGB);
          data[i] = a << 24 | b << 16 | g << 8 | r << 0;
        }
      }
      function applyPalette2(rgba, palette, format = "rgb565") {
        if (!rgba || !rgba.buffer) {
          throw new Error("quantize() expected RGBA Uint8Array data");
        }
        if (!(rgba instanceof Uint8Array) && !(rgba instanceof Uint8ClampedArray)) {
          throw new Error("quantize() expected RGBA Uint8Array data");
        }
        if (palette.length > 256) {
          throw new Error("applyPalette() only works with 256 colors or less");
        }
        const data = new Uint32Array(rgba.buffer);
        const length = data.length;
        const bincount = format === "rgb444" ? 4096 : 65536;
        const index = new Uint8Array(length);
        const cache = new Array(bincount);
        const hasAlpha = format === "rgba4444";
        if (format === "rgba4444") {
          for (let i = 0; i < length; i++) {
            const color = data[i];
            const a = color >> 24 & 255;
            const b = color >> 16 & 255;
            const g = color >> 8 & 255;
            const r = color & 255;
            const key = rgba8888_to_rgba4444(r, g, b, a);
            const idx = key in cache ? cache[key] : cache[key] = nearestColorIndexRGBA(r, g, b, a, palette);
            index[i] = idx;
          }
        } else {
          const rgb888_to_key = format === "rgb444" ? rgb888_to_rgb444 : rgb888_to_rgb565;
          for (let i = 0; i < length; i++) {
            const color = data[i];
            const b = color >> 16 & 255;
            const g = color >> 8 & 255;
            const r = color & 255;
            const key = rgb888_to_key(r, g, b);
            const idx = key in cache ? cache[key] : cache[key] = nearestColorIndexRGB(r, g, b, palette);
            index[i] = idx;
          }
        }
        return index;
      }
      function nearestColorIndexRGBA(r, g, b, a, palette) {
        let k = 0;
        let mindist = 1e100;
        for (let i = 0; i < palette.length; i++) {
          const px2 = palette[i];
          const a2 = px2[3];
          let curdist = sqr2(a2 - a);
          if (curdist > mindist)
            continue;
          const r2 = px2[0];
          curdist += sqr2(r2 - r);
          if (curdist > mindist)
            continue;
          const g2 = px2[1];
          curdist += sqr2(g2 - g);
          if (curdist > mindist)
            continue;
          const b2 = px2[2];
          curdist += sqr2(b2 - b);
          if (curdist > mindist)
            continue;
          mindist = curdist;
          k = i;
        }
        return k;
      }
      function nearestColorIndexRGB(r, g, b, palette) {
        let k = 0;
        let mindist = 1e100;
        for (let i = 0; i < palette.length; i++) {
          const px2 = palette[i];
          const r2 = px2[0];
          let curdist = sqr2(r2 - r);
          if (curdist > mindist)
            continue;
          const g2 = px2[1];
          curdist += sqr2(g2 - g);
          if (curdist > mindist)
            continue;
          const b2 = px2[2];
          curdist += sqr2(b2 - b);
          if (curdist > mindist)
            continue;
          mindist = curdist;
          k = i;
        }
        return k;
      }
      function snapColorsToPalette(palette, knownColors, threshold = 5) {
        if (!palette.length || !knownColors.length)
          return;
        const paletteRGB = palette.map((p) => p.slice(0, 3));
        const thresholdSq = threshold * threshold;
        const dim = palette[0].length;
        for (let i = 0; i < knownColors.length; i++) {
          let color = knownColors[i];
          if (color.length < dim) {
            color = [color[0], color[1], color[2], 255];
          } else if (color.length > dim) {
            color = color.slice(0, 3);
          } else {
            color = color.slice();
          }
          const r = nearestColorIndexWithDistance(paletteRGB, color.slice(0, 3), euclideanDistanceSquared);
          const idx = r[0];
          const distanceSq = r[1];
          if (distanceSq > 0 && distanceSq <= thresholdSq) {
            palette[idx] = color;
          }
        }
      }
      function sqr2(a) {
        return a * a;
      }
      function nearestColorIndex(colors, pixel, distanceFn = euclideanDistanceSquared) {
        let minDist = Infinity;
        let minDistIndex = -1;
        for (let j = 0; j < colors.length; j++) {
          const paletteColor = colors[j];
          const dist = distanceFn(pixel, paletteColor);
          if (dist < minDist) {
            minDist = dist;
            minDistIndex = j;
          }
        }
        return minDistIndex;
      }
      function nearestColorIndexWithDistance(colors, pixel, distanceFn = euclideanDistanceSquared) {
        let minDist = Infinity;
        let minDistIndex = -1;
        for (let j = 0; j < colors.length; j++) {
          const paletteColor = colors[j];
          const dist = distanceFn(pixel, paletteColor);
          if (dist < minDist) {
            minDist = dist;
            minDistIndex = j;
          }
        }
        return [minDistIndex, minDist];
      }
      function nearestColor(colors, pixel, distanceFn = euclideanDistanceSquared) {
        return colors[nearestColorIndex(colors, pixel, distanceFn)];
      }
      function GIFEncoder(opt = {}) {
        const { initialCapacity = 4096, auto = true } = opt;
        const stream = createStream(initialCapacity);
        const HSIZE = 5003;
        const accum = new Uint8Array(256);
        const htab = new Int32Array(HSIZE);
        const codetab = new Int32Array(HSIZE);
        let hasInit = false;
        return {
          reset() {
            stream.reset();
            hasInit = false;
          },
          finish() {
            stream.writeByte(constants_default.trailer);
          },
          bytes() {
            return stream.bytes();
          },
          bytesView() {
            return stream.bytesView();
          },
          get buffer() {
            return stream.buffer;
          },
          get stream() {
            return stream;
          },
          writeHeader,
          writeFrame(index, width, height, opts = {}) {
            const {
              transparent = false,
              transparentIndex = 0,
              delay = 0,
              palette = null,
              repeat = 0,
              colorDepth = 8,
              dispose = -1
            } = opts;
            let first = false;
            if (auto) {
              if (!hasInit) {
                first = true;
                writeHeader();
                hasInit = true;
              }
            } else {
              first = Boolean(opts.first);
            }
            width = Math.max(0, Math.floor(width));
            height = Math.max(0, Math.floor(height));
            if (first) {
              if (!palette) {
                throw new Error("First frame must include a { palette } option");
              }
              encodeLogicalScreenDescriptor(stream, width, height, palette, colorDepth);
              encodeColorTable(stream, palette);
              if (repeat >= 0) {
                encodeNetscapeExt(stream, repeat);
              }
            }
            const delayTime = Math.round(delay / 10);
            encodeGraphicControlExt(stream, dispose, delayTime, transparent, transparentIndex);
            const useLocalColorTable = Boolean(palette) && !first;
            encodeImageDescriptor(stream, width, height, useLocalColorTable ? palette : null);
            if (useLocalColorTable)
              encodeColorTable(stream, palette);
            encodePixels(stream, index, width, height, colorDepth, accum, htab, codetab);
          }
        };
        function writeHeader() {
          writeUTFBytes(stream, "GIF89a");
        }
      }
      function encodeGraphicControlExt(stream, dispose, delay, transparent, transparentIndex) {
        stream.writeByte(33);
        stream.writeByte(249);
        stream.writeByte(4);
        if (transparentIndex < 0) {
          transparentIndex = 0;
          transparent = false;
        }
        var transp, disp;
        if (!transparent) {
          transp = 0;
          disp = 0;
        } else {
          transp = 1;
          disp = 2;
        }
        if (dispose >= 0) {
          disp = dispose & 7;
        }
        disp <<= 2;
        const userInput = 0;
        stream.writeByte(0 | disp | userInput | transp);
        writeUInt16(stream, delay);
        stream.writeByte(transparentIndex || 0);
        stream.writeByte(0);
      }
      function encodeLogicalScreenDescriptor(stream, width, height, palette, colorDepth = 8) {
        const globalColorTableFlag = 1;
        const sortFlag = 0;
        const globalColorTableSize = colorTableSize(palette.length) - 1;
        const fields = globalColorTableFlag << 7 | colorDepth - 1 << 4 | sortFlag << 3 | globalColorTableSize;
        const backgroundColorIndex = 0;
        const pixelAspectRatio = 0;
        writeUInt16(stream, width);
        writeUInt16(stream, height);
        stream.writeBytes([fields, backgroundColorIndex, pixelAspectRatio]);
      }
      function encodeNetscapeExt(stream, repeat) {
        stream.writeByte(33);
        stream.writeByte(255);
        stream.writeByte(11);
        writeUTFBytes(stream, "NETSCAPE2.0");
        stream.writeByte(3);
        stream.writeByte(1);
        writeUInt16(stream, repeat);
        stream.writeByte(0);
      }
      function encodeColorTable(stream, palette) {
        const colorTableLength = 1 << colorTableSize(palette.length);
        for (let i = 0; i < colorTableLength; i++) {
          let color = [0, 0, 0];
          if (i < palette.length) {
            color = palette[i];
          }
          stream.writeByte(color[0]);
          stream.writeByte(color[1]);
          stream.writeByte(color[2]);
        }
      }
      function encodeImageDescriptor(stream, width, height, localPalette) {
        stream.writeByte(44);
        writeUInt16(stream, 0);
        writeUInt16(stream, 0);
        writeUInt16(stream, width);
        writeUInt16(stream, height);
        if (localPalette) {
          const interlace = 0;
          const sorted = 0;
          const palSize = colorTableSize(localPalette.length) - 1;
          stream.writeByte(128 | interlace | sorted | 0 | palSize);
        } else {
          stream.writeByte(0);
        }
      }
      function encodePixels(stream, index, width, height, colorDepth = 8, accum, htab, codetab) {
        lzwEncode_default(width, height, index, colorDepth, stream, accum, htab, codetab);
      }
      function writeUInt16(stream, short) {
        stream.writeByte(short & 255);
        stream.writeByte(short >> 8 & 255);
      }
      function writeUTFBytes(stream, text) {
        for (var i = 0; i < text.length; i++) {
          stream.writeByte(text.charCodeAt(i));
        }
      }
      function colorTableSize(length) {
        return Math.max(Math.ceil(Math.log2(length)), 1);
      }
      var src_default = GIFEncoder;
    }
  });

  // src/crop.js
  var avatar = {
    name: "avatar",
    ratio: 1,
    height: 256,
    limit: 1e5,
    zone: ".js-account-edit-avatar",
    field: "input.js-account-edit-avatar__button[name=avatar_file][type=file]"
  };
  var cover = {
    name: "profile cover",
    ratio: 4,
    height: 500,
    limit: 4e6,
    zone: ".profile-cover-change-popup",
    field: "input.js-profile-cover-upload[name=cover_file][type=file]"
  };
  function fits(target, width, height, bytes2) {
    return height > 0 && height <= target.height && width === height * target.ratio && bytes2 > 0 && bytes2 < target.limit;
  }
  var clamp = (n, max) => Math.max(-max, Math.min(n, max));
  var Crop = class {
    constructor(width, height, target) {
      Object.assign(this, { width, height, target });
      this.reset();
    }
    reset() {
      Object.assign(this, { x: 0, y: 0, turn: 0, fx: 1, fy: 1, zoom: 1 });
    }
    // All lengths are in units of the crop height. Reflect in screen axes
    // after the rotation so the controls always follow what is on screen.
    get extent() {
      const { width, height, turn, target, zoom } = this;
      const [w, h] = turn % 2 ? [height, width] : [width, height];
      const scale = Math.max(target.ratio / w, 1 / h) * zoom;
      return { scale, dx: (w * scale - target.ratio) / 2, dy: (h * scale - 1) / 2 };
    }
    get outputHeight() {
      return Math.max(1, Math.min(this.target.height, Math.round(1 / this.extent.scale)));
    }
    get unchanged() {
      return !this.turn && this.fx === 1 && this.fy === 1 && this.zoom === 1;
    }
    move(x, y) {
      const { dx, dy } = this.extent;
      this.x = clamp(x, Math.max(0, dx));
      this.y = clamp(y, Math.max(0, dy));
    }
    magnify(value, x = 0, y = 0) {
      const next = Math.min(8, Math.max(1, value));
      const factor = next / this.zoom;
      this.zoom = next;
      this.move(x + (this.x - x) * factor, y + (this.y - y) * factor);
    }
    rotate(direction) {
      const old = this.extent.scale;
      this.turn = (this.turn + direction + 4) % 4;
      [this.fx, this.fy] = [this.fy, this.fx];
      const factor = direction * this.extent.scale / old;
      this.move(-this.y * factor, this.x * factor);
    }
    matrix(h) {
      const cos = [1, 0, -1, 0][this.turn];
      const sin = [0, 1, 0, -1][this.turn];
      const s = h * this.extent.scale;
      return [
        cos * this.fx * s,
        sin * this.fy * s,
        -sin * this.fx * s,
        cos * this.fy * s,
        (this.target.ratio / 2 + this.x) * h,
        (0.5 + this.y) * h
      ];
    }
    draw(ctx, image) {
      const { width, height } = ctx.canvas;
      ctx.resetTransform();
      ctx.clearRect(0, 0, width, height);
      ctx.setTransform(...this.matrix(height));
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, -this.width / 2, -this.height / 2, this.width, this.height);
    }
  };
  function context(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw Error("canvas unavailable");
    return ctx;
  }
  async function still(crop, image, check) {
    const { target } = crop;
    for (let h = crop.outputHeight; h >= 1; h = Math.floor(h * 0.86)) {
      const w = h * target.ratio;
      const ctx = context(w, h);
      crop.draw(ctx, image);
      const encode = (type, quality) => new Promise(
        (resolve, reject) => ctx.canvas.toBlob(
          (blob) => {
            if (!blob) reject(Error("image encoding failed"));
            else resolve(blob);
          },
          type,
          quality
        )
      );
      const png = await encode("image/png");
      check();
      if (fits(target, w, h, png.size)) return png;
      if (ctx.getImageData(0, 0, w, h).data.some((v, i) => i % 4 === 3 && v !== 255)) continue;
      for (const quality of [0.97, 0.93, 0.89, 0.82, 0.75]) {
        const jpg = await encode("image/jpeg", quality);
        check();
        if (fits(target, w, h, jpg.size)) return jpg;
      }
    }
    throw Error("could not fit the image");
  }

  // src/gif.js
  var import_omggif = __toESM(require_omggif(), 1);
  var import_gifenc = __toESM(require_gifenc(), 1);
  var { quantize, applyPalette } = import_gifenc.default;
  function readGif(bytes2) {
    const reader = new import_omggif.GifReader(bytes2);
    const { width, height } = reader;
    if (width > 5e3 || height > 5e3) throw Error("maximum input dimensions are 5000 × 5000");
    const count = reader.numFrames();
    if (!count || !width || !height || count > 3e3) throw Error("invalid gif or over 3000 frames");
    const frames = Array.from({ length: count }, (_, i) => reader.frameInfo(i));
    for (const f of frames) {
      const codeSize = bytes2[f.data_offset];
      if (!f.width || !f.height || f.x + f.width > width || f.y + f.height > height || f.palette_offset == null || codeSize < 1 || codeSize > 8 || f.disposal > 3) {
        throw Error("invalid gif frame");
      }
    }
    const first = frames[0];
    const opaque = first.width === width && first.height === height && first.transparent_index == null && frames.every((f) => f.disposal !== 2) && first.disposal !== 3;
    return { reader, frames, opaque };
  }
  function schedule(frames, stride) {
    const groups = /* @__PURE__ */ new Map();
    let last = 0;
    for (let i = 0; i < frames.length; i++) {
      const raw = frames[i].delay;
      const delay = stride > 1 && raw < 2 ? 10 : raw;
      const previous = groups.get(last);
      if (i % stride === 0 || previous + delay > 65535) {
        last = i;
        groups.set(i, delay);
      } else {
        groups.set(last, previous + delay);
      }
    }
    return groups;
  }
  function indexed(rgba, budget) {
    const exact = /* @__PURE__ */ new Map();
    let alpha = false;
    let pixels = new Uint8Array(rgba.length / 4);
    for (let i = 0; i < pixels.length; i++) {
      const p = i * 4;
      if (rgba[p + 3] < 128) {
        alpha = true;
      } else if (exact.size <= budget) {
        const rgb = rgba[p] << 16 | rgba[p + 1] << 8 | rgba[p + 2];
        if (!exact.has(rgb)) exact.set(rgb, exact.size);
        pixels[i] = exact.get(rgb);
      }
    }
    let palette = Array.from(exact.keys());
    if (palette.length + Number(alpha) > budget) {
      const bins = /* @__PURE__ */ new Set();
      for (let p = 0; p < rgba.length && bins.size <= 4096; p += 4) {
        bins.add(rgba[p] >> 3 << 11 | rgba[p + 1] >> 2 << 5 | rgba[p + 2] >> 3);
      }
      const format = bins.size > 4096 ? "rgb444" : "rgb565";
      const colors = quantize(rgba, budget - Number(alpha), { format });
      pixels = applyPalette(rgba, colors);
      palette = colors.map(([r, g, b]) => r << 16 | g << 8 | b);
    }
    let transparent;
    if (alpha) {
      transparent = palette.length;
      palette.push(0);
      for (let i = 0; i < pixels.length; i++) {
        if (rgba[4 * i + 3] < 128) pixels[i] = transparent;
      }
    }
    while (palette.length < 2 || palette.length & palette.length - 1) palette.push(0);
    return { palette, pixels, transparent };
  }
  function difference(ctx, current, previous) {
    const { width, height, data } = current;
    if (!previous) return { x: 0, y: 0, ...currentRect(current) };
    const a = new Uint32Array(data.buffer);
    const b = new Uint32Array(previous.data.buffer);
    let x = width, y = height, right = -1, bottom = -1;
    for (let i = 0; i < a.length; i++) {
      if (a[i] === b[i]) continue;
      const col = i % width, row = Math.floor(i / width);
      x = Math.min(x, col);
      y = Math.min(y, row);
      right = Math.max(right, col);
      bottom = row;
    }
    if (right < 0) return { x: 0, y: 0, width: 1, height: 1, data: data.slice(0, 4) };
    return { x, y, ...currentRect(ctx.getImageData(x, y, right - x + 1, bottom - y + 1)) };
  }
  function currentRect({ width, height, data }) {
    return { width, height, data };
  }
  async function attempt(gif, crop, source, output, height, colors, stride, progress) {
    const { reader, frames, opaque } = gif;
    const width = height * crop.target.ratio;
    const dst = context(width, height);
    const screen = source.createImageData(reader.width, reader.height);
    const delays = schedule(frames, stride);
    let writer, previous;
    let tick = performance.now();
    for (const [i, f] of frames.entries()) {
      const saved = f.disposal === 3 ? screen.data.slice() : null;
      reader.decodeAndBlitFrameRGBA(i, screen.data);
      if (delays.has(i)) {
        source.putImageData(screen, 0, 0);
        crop.draw(dst, source.canvas);
        const current = dst.getImageData(0, 0, width, height);
        const rect = difference(dst, current, previous);
        const { palette, pixels, transparent } = indexed(rect.data, colors);
        const first = !writer;
        writer ??= new import_omggif.GifWriter(output, width, height, { loop: reader.loopCount(), palette });
        const size = writer.addFrame(rect.x, rect.y, rect.width, rect.height, pixels, {
          delay: delays.get(i),
          disposal: opaque ? 1 : 2,
          transparent,
          palette: first ? void 0 : palette
        });
        if (size + 1 >= output.length) return null;
        if (opaque) previous = current;
      }
      if (saved) screen.data.set(saved);
      if (f.disposal === 2) {
        for (let y = f.y; y < f.y + f.height; y++) {
          const p = (reader.width * y + f.x) * 4;
          screen.data.fill(0, p, p + f.width * 4);
        }
      }
      if (performance.now() - tick > 32) {
        await progress(width, i + 1);
        tick = performance.now();
      }
    }
    return new Blob([output.subarray(0, writer.end())], { type: "image/gif" });
  }
  async function animate(crop, gif, progress) {
    const source = context(crop.width, crop.height);
    const output = new Uint8Array(crop.target.limit);
    const plans = [
      [1, 256],
      [1, 128],
      [0.85, 128],
      [0.72, 96],
      [0.6, 64],
      [0.48, 48],
      [0.38, 32],
      [0.32, 32],
      [0.28, 24]
    ];
    for (let stride = 2; stride < gif.frames.length; stride *= 2) {
      plans.push([0.38, 32, stride], [0.28, 24, stride]);
    }
    for (const [scale, colors, stride = 1] of plans) {
      const height = Math.max(1, Math.round(crop.outputHeight * scale));
      await progress(height * crop.target.ratio, 0);
      const result = await attempt(gif, crop, source, output, height, colors, stride, progress);
      if (result) return result;
    }
    throw Error("gif too large — try a shorter animation");
  }

  // src/editor.css
  var editor_default = ":host { all: initial; }\n* { box-sizing: border-box; }\ndialog {\n  --page: #141416; --ink: #fafafa; --text: #d6d6da; --muted: #a1a1aa;\n  --line: #39393e; --border: #69696f; --tint: #222225; --accent: #b6a4ff; --error: #ff9991;\n  color-scheme: dark;\n  color: var(--text);\n  background: var(--page);\n  border: 1px solid var(--border);\n  width: min(844px, 96vw);\n  max-width: none;\n  max-height: 94dvh;\n  padding: clamp(14px, 3vw, 26px);\n  font: 14px/1.45 'osu crop plex', 'IBM Plex Mono', monospace;\n  text-transform: lowercase;\n  text-align: left;\n  margin: auto;\n  overscroll-behavior: contain;\n}\ndialog.light {\n  --page: #fdfdfd; --ink: #141414; --text: #393939; --muted: #707070;\n  --line: #ddd; --border: #bbb; --tint: #f2f2f4; --accent: #7157d5; --error: #982d23;\n  color-scheme: light;\n}\ndialog::backdrop { background: rgb(13 13 16 / .82); }\n[hidden] { display: none !important; }\nheader, footer, .row, .tools, button { display: flex; align-items: center; gap: 10px; }\nheader { border-bottom: 1px solid var(--line); padding-bottom: 15px; }\nh1 { font: inherit; color: var(--ink); margin: 0 auto 0 0; -webkit-text-stroke: .3px; }\nh1 span { color: var(--muted); -webkit-text-stroke: 0; }\nbutton, input { font: inherit; text-transform: inherit; cursor: pointer; color: var(--ink); }\nbutton {\n  justify-content: center;\n  background: none;\n  padding: 7px 11px;\n  min-height: 36px;\n  border-radius: 0;\n  border: 1px solid var(--border);\n}\nbutton:hover:enabled, .tools button:hover:enabled { background: var(--tint); }\nbutton:disabled { opacity: .45; cursor: default; }\nbutton.primary { background: var(--ink); color: var(--page); border-color: var(--ink); }\nbutton.primary:hover:enabled { color: var(--page); background: var(--ink); opacity: .85; }\nbutton.plain { border-color: transparent; padding-inline: 6px; }\nsvg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linejoin: round; stroke-linecap: round; }\n#theme svg { width: 18px; height: 18px; }\n#theme:hover svg { stroke-width: 2; }\ndialog.light .sun, dialog:not(.light) .moon { display: none; }\n:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\nmain { display: grid; grid-template-columns: minmax(0, 1fr) 211px; gap: 24px; margin-block: 22px; }\n.stage {\n  position: relative;\n  overflow: hidden;\n  display: grid;\n  place-items: center;\n  height: clamp(220px, 49dvh, 428px);\n  background: repeating-conic-gradient(#333337 0 25%, #29292c 0 50%) 0 / 18px 18px;\n  isolation: isolate;\n  touch-action: none;\n  user-select: none;\n  cursor: grab;\n}\n.stage:active { cursor: grabbing; }\n.frame { position: relative; pointer-events: none; }\n.frame img { position: absolute; top: 0; left: 0; transform-origin: 0 0; max-width: none; }\n.frame::after {\n  content: '';\n  position: absolute;\n  inset: 0;\n  outline: 1px solid #fff9;\n  box-shadow: 0 0 0 100vmax #09090ca8;\n  background: linear-gradient(#fff 0 0) top left, linear-gradient(#fff 0 0) top right,\n    linear-gradient(#fff 0 0) bottom left, linear-gradient(#fff 0 0) bottom right;\n  background-size: 13px 2px;\n  background-repeat: no-repeat;\n}\n.stage:active .frame::before {\n  content: '';\n  position: absolute;\n  inset: 0;\n  z-index: 1;\n  background: linear-gradient(#fff6 1px, transparent 1px), linear-gradient(90deg,#fff6 1px,transparent 1px);\n  background-size: 33.333% 33.333%;\n}\n.stage.review { cursor: default; }\n.review .frame img { width: 100%; height: 100%; }\n.review .frame::after, .stage.review .frame::before { display: none; }\naside { display: flex; flex-direction: column; gap: 18px; }\n.row, .tools { justify-content: space-between; }\n.tools { gap: 6px; margin-block: 14px 6px; }\n.tools button { flex: 1; }\nsection { padding-top: 17px; border-top: 1px solid var(--line); }\n#file { color: var(--ink); text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }\nsmall, #meta, #status { display: block; color: var(--muted); font-size: 12px; }\n#meta, small { margin-top: 6px; }\n#status { margin-right: auto; overflow-wrap: anywhere; }\n#status.error { color: var(--error); }\n#zoom { width: 100%; accent-color: var(--accent); margin: 12px 0 0; }\nfooter { padding-top: 18px; border-top: 1px solid var(--line); flex-wrap: wrap; justify-content: end; }\n#reset { margin-left: -7px; }\n@media (max-width: 680px) {\n  main { grid-template-columns: minmax(0,1fr); gap: 14px; margin-block: 14px; }\n  .stage { height: clamp(115px, 100dvh - 490px, min(72vw, 37dvh)); }\n  aside { gap: 10px; }\n  section { padding-top: 10px; }\n  #controls { display: grid; grid-template-columns: minmax(0,1fr) minmax(76px,31%); gap: 4px 12px; }\n  .tools { margin: 0; grid-column: 1; }\n  #reset { grid-area: 2/2; margin: 0; }\n  #zoom { grid-row: 1; grid-column: 2; width: 100%; margin: 0; }\n  .tools button { padding-inline: 3px; }\n  #status:not(:empty) { flex-basis: 100%; }\n  header, footer { gap: 5px; }\n  h1 { font-size: 13px; }\n  button { padding: 6px; }\n}\n@media (max-width: 680px) and (max-height: 680px) {\n  header { padding-bottom: 6px; }\n  main { margin-block: 9px; gap: 9px; }\n  aside { gap: 6px; }\n  section, footer { padding-top: 6px; }\n  #meta { margin-top: 0; }\n  #file { display: none; }\n  #size { margin-top: 2px; }\n  .stage { height: clamp(115px, 100dvh - 402px, 55vw); }\n}\n";

  // src/editor.html
  var editor_default2 = '<dialog aria-labelledby="title" lang="en">\n  <header>\n    <h1 id="title">osu! crop <span>/</span> <bdi id="target"></bdi></h1>\n    <button class="plain" id="theme">\n      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n        <path class="moon" d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>\n        <g class="sun">\n          <circle cx="12" cy="12" r="4.25"/>\n          <path d="M12 1.5v2.3M12 20.2v2.3M1.5 12h2.3M20.2 12h2.3M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>\n        </g>\n      </svg>\n    </button>\n    <button class="plain" id="close" aria-label="close" title="close (esc)">\n      <svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg>\n    </button>\n  </header>\n  <main hidden>\n    <div class="stage" tabindex="0" aria-label="crop area, move with arrow keys">\n      <div class="frame"><img alt="crop" draggable="false"></div>\n    </div>\n    <aside>\n      <div><div id="file"></div><div id="meta"></div></div>\n      <section id="controls">\n        <label class="row" for="zoom">zoom <output>100%</output></label>\n        <input type="range" min="100" max="800" value="100" id="zoom">\n        <div class="tools">\n          <button id="left" title="rotate left" aria-label="rotate left"><svg viewBox="0 0 24 24"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg></button>\n          <button id="right" title="rotate right" aria-label="rotate right"><svg viewBox="0 0 24 24"><path d="M21 4v6h-6m6 0a9 9 0 1 0-2 8"/></svg></button>\n          <button id="horizontal" title="flip horizontally" aria-label="flip horizontally"><svg viewBox="0 0 24 24"><path d="M12 2v20M8 5v14H2ZM16 5v14h6Z"/></svg></button>\n          <button id="vertical" title="flip vertically" aria-label="flip vertically"><svg viewBox="0 0 24 24"><path d="M2 12h20M5 8h14V2ZM5 16h14v6Z"/></svg></button>\n        </div>\n        <button id="reset" class="plain">reset</button>\n      </section>\n      <section><div class="row"><span id="label">crop</span><span id="ratio"></span></div><small id="size"></small></section>\n    </aside>\n  </main>\n  <footer>\n    <div id="status" role="status" aria-live="polite">opening image…</div>\n    <button id="cancel" class="plain">cancel</button>\n    <button id="back" hidden>edit</button>\n    <button id="apply" class="primary" hidden>preview</button>\n  </footer>\n</dialog>\n';

  // node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2
  var ibm_plex_mono_latin_400_normal_default = "data:font/woff2;base64,d09GMgABAAAAADk4ABEAAAAAoKgAADjWAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGkwbhi4chgIGYACEWAhACYJzERAKgookgetwC4QyAAE2AiQDiGAEIAWDOgeJaQyDNBsXjhXTbZ7yOAD4eOFOxjET2DjAjwZPHR2MYeOANw57mez/j8nJkMEyYFP/gtgw4kI9oUYgYxuB0J4zmc3iMW8FukJY1pL5oikfVhF6cSF/cNtrRVJDP8GBkeCg8XZjOLs3RiQSN1x1NmaMHPzRbLwqlcIQxGar1JoMPVoRlVflaE34DHCHFTHuBMEcev9JO0RHyJIYPaCcnpsRE7asB5qSn/Dse5N0Uy+ZFdsVNSvwzp9wPuziMEBzVmmT4BIzIsR9IkpCJooG94r/UrlSvfuasLu0Th2oUvc1qYj/n83KX9RFXdWobqkaBDRSa0aDdIAYGSE6jEzw8t1sQwMfcGggyuzI2fr45+WenSvwMbIoTYOStlaLWoCBtsBaFHEU2qMY3l+UYIwTkVn/+/3mmS1wMdN7PqVYJBEyv/bZRbzm14ACWQCHX1c/W+9Cu48GJTB0KfUfirQABsSuH5JF5ct/1f17r/1AOtfWm9q5U0egiSdi26FP+amUqlF3oGS1h6UEU3nElYn4r/0+e5flrCNwkOREoyTh8AkZ+GRMlIpREYpu+TFyZKrepU2T8t3uuAsB2g6yIGOFLkBXfpcvOn8bZPD/36ZVWvc9lcvbvVSGVVynljDIBE3hDKdOwtLTs36Xvr5+j1czrCXSMLj0y31sWYMYc7RnT04YdbwISUBxMuH8vU6rlZz8PUDsd6c/QCx6+nr6iYUGlmytlbDtBRmCvM4Rk8M+9jlHhCVBUQFX1bUlU9HWB0/vjbc/2DsLMLKPpxbUC04nllA4nqe/N/lsLYDtiW9TrCl3PlDGgwuYVkEsgHms1ILj1sAGrWfcyavLcBPM4Nq8R774MPpnTP0+6b85TW4lrZrgQEFA1nsMaa4QaU01thqkPfL5ICvXJXjlVXglfA4C6A5A4kHslgKukF91isxIkbkpsjhFtqTI0b/+mADUBcgIpUZCQFc2vJArV9tBiPp5XFsDRP0W7miCqGMBnjNSwM9DOPYAMyLeEpH5tw8cKC5GSigeJeASBP547an7/varmy676azjDtntlZv0+/9qp/VWWmyuv4MCMK857t4Xp+smSu55U5d6N9TBLxsTn8wRKD6RMEBx89bOI8NtcsTSo3HAm7zLG9zi63lq59L2CcKOT3gZL0QrT9pZxK5RPuAuiowggL4CStznUigkDm4qpD7T5EqxttYBLRaxmB3Z6XvLJwQWsvbZ1yJQTgsl+eFkAGoAiE5IAoX8fi5y6aAPyEaOaJmBO4tPMfizKBVgV67t+PbqQbtRENGEwm9WKi7W8W6gWd9yKxTXgV+68ojho7HBLT7i7/OMP84T9nnBV/HNvM077HjJJ9xFIThkCBuUPL6ngDIuNbZbbs+V5UwMARDghoDCu1MuuljxuHw5nzvWwYONLRC7S1NzI8Ti2hYuh9D3zsY2SMmOII8g+nA9/joq3xf3FQvjQRFC5xcTVFFmmFuSZClSQT8VDz8Y4kgg2Xk1om4Z959T5iAgbvwB2t/+EAojzq1cEiuqCIooX0AV89sD/zgWE7pU8XxOtO+J9eFjDKyy/NZ6U+BfR3HjwIIhTYo+ybs3APuSWq+kGMcYeJdl9xrMz60nH2PgP4Wyuf40aVCnRpWwLEmiBPHixIaJr1JTfx/t84epr3d1ca+0uxflcc+s2Kd76yEb4xjHOMYxjnGMgQWF0h1/uCcv3nxRQIFxKkDCkH9oVSCABggL1QsjsOhzBb7aSvd5oKAcvyJoJJAJIjZDDeEn0SZIdQ8E4u5nIRPwCAX2c5PUKdYIAURQxPU0BEkBQScOfJF5fyygAPJFBoAN9A9F7OGTcKOxZpJhAkTxLDgKjAfAuo0DN+YIyPAFNub/P0DKQMmDoNeALPELwFAkkEAB9EdCQH+svBpYLYACCuhBxFOALIU69fp/zAZPHsiT+XP+WowhlEgyvDQcAofBEXAUHB8nwwG4LcMI+IXDFg9PIaR/q4MeaGJeAmXDuiyOKz/365gHQhZEzJeKy8KhVpOHkz5vZGIANIL6F5B6HYC6AlTLK2E1qBz4/x8C+d/RygW0HlsJrepWZCuu5fYftpbylrLmqmYXBLAc2AMcAy5oBzEzAGIyO3mIiTiN/nOL/mWK1WxUqQAxcuRq0iZKkHBYpGg9uvXKFihPkXwtwsiMUaBModbSyzBkxKAx5SpI1KuVZkCwaj+16HDBRR+cU6fP/5DvmoH2u+sf94Rss0JiURgcnkoiU5g0OoPI4jnEEThivKPOOOmU0846od93X3z10zc//PJb2V///NdQVVP3R0tPW8dA12drzU1MzSyMLYUBWB8MEYQRgzjxkiRIlEyLjxCusgRp1SjUJAuRkqQB3eu5BHEDKt6NittQ8UFUUhDkCwT5d3HfwMTtUNyt23YY87nt9O0xhayGcR03uZg5BMHhDLXAIHqcOQQbgsIzhxA44yAZG/MDxCBuztC4rmJObxeuJlwxSMd7JtlD5ZwH2LhBd+W1a9W7c/zg0iDyVKsyGJQxh1AdORR3YnTj6qRz6hhp/MIkxgYZFhNXwB0YfBZADi4Fgkg8HmcYfM31Rr2m4IPBDqtXSoa1SbVZ5aW53UtKQgPn0dy5LPZA/BSnE/GD93QpMo4o5ns25LX+cgagc+cQbfFkbBhCz7riuWdBQHbxCw+2IPJOBTCHSDZPwAAEWD1QTFkhhKCE2PxNAADQMQAAPwWgO0DyBZD2T0B/APwbODsEvI7q0NaTo1LGnZHDoENRch0JT7KUjQnkffO3ITkPqAzn0Hp6S5zf79UAtKLZzIzVall1LnTXSmtnuIPoaLIrkODqKcMZRv4AHtR2VjBaT21A2wK8n5dpyboK0KizMhAGujuQyAluXl3oVNM6a2xHlLZWjUcHku6uwYOB0TJ0rhQ0LtWwUL6a134mXlSnQ5VyQ6IWuStjV6t0SPzeWUVnUyKBsqGDalOopq2J6px7VtFVTD6ci+OLqMu3zEgPnRsYGpdpGyGi2cq3aU0D3xfugAlIf/kLYa1XSpHPNlcynh6JPF4SpctCWtnM97ne+LSxrjFRaVRRleu1tbqzXtH+iEgnNpOQPwicVjtPzcRlLduB7BKsfuSW1zzwnmwS33zq15RFBSSAiOiAUXg4QgShJYPO4yMmSBJaTskhQ3mpRNZvGgHrJb0XlhFCUtKKB/pgJz0E60QJKJBoi/4AQpbwxiFUxL0liKX2t7WIfhQIvxAlqmgkP016xOrc8T12HjCieA0YWXzdUgM+90BmhCWLOs5uM/MnD9IPluopBCJKBczpXn25k0Cn9EHtBF0V/co9ZZHJJzyoAv80ZDq17xpP9RESSoJs2AI+EA6IEWxJJ+oy+55EUPOi68zhruM80FUOhS4uW2ZZYVo45m2FEWwJXrGXsWE76gHgfDpoSZVl6AooHYGshQbTjOWgQnLdwWS5YW9ng+InNA8kR1tlaKXBoGb4lETrmLFbFK22QtX6FbDYJXG2n+R+H6IMcvW4cGPpMcSEqzdnZvzFTPxwIUxCLEwr61ke3ORLozG97ceno/tzAhj6BapmbFpRlnaLbXCF3NuCxIioHqJl8JCwLIj3DoubW8RCKmaYQ4kcVgzxbGMaQgDn9Nl4hZzbAnBGLOc9CbeGLZ2wZIv1sSjzpyCXRTeoseR6V/r2BcabQ6Aq7Ry9lWtXNITP505sgD44cAGOGhqHqy68z336UuIFyCaOZGzJEDOfRVU1+q5tber5M8r2DRaF1iiMRdl6i+wfdsJg70b/EvCJEVk/Nb+dm9Jq68gIGoDKMUwso9iWkZdAKqChMCiLGPlp5mXcDk9x7i6HlS5eIK7PiiOPl1i7tdwM+FMo/o7yO/m9wwj7MvpwvWOdrwKu10DG8XOf0Y8i3HwhbTjFn35k5Yotd+D+eubX9+HoI4zBM1pUPVzPMBWb2EMc4IsU/PxQPc9dFFhVcBT9XM760swvNKhKTwnmVp/Cama4845d6aRtlGR5P7P4zOKOSRw3M5x9v+mKIsVgcAcI75NKZ2+JzND2yLOYvQqYwgDs0Z0vmc6OOdK++svJRekw8f41geJjHsuG24EJtGw1OpPLs53elvAR24eP60ChaqSn4BqMQU87pjjdvT0hwtgZghsYafpQC/nTjrTeXubRvUCy4oS/DtMTYYdPh4/9+4cokT7dmcxgEk+pMNr8TFlBT4vEbJ9yYgPbh266xvJyEOd4G3sggSvtM8aRQ8Ad44EQsfeu6A79SoFxxbzHxkvz/XZojakZUEJyaETZtBv2FFtiIc0z8qzU0a7AQ5iBHTF5K7eXq9koOVotqmNgpiZloNl6xqUUMZzACdJKCqrVfcKNJRXKXdSqNdfYBHpOfx42BdiHD+lWREdL/u9KzVOMXmcEnx2JJRolhT5tkkbQ00BHp9TaVrQDSjAqRtQKF8mnljAR6iaGZQoGFEhCb3DRYbGlisTWR4J7lgMjE0wthGFSTvMUsc+i6wNBBvaRZELd6DHtvjnbufoyXEK+IBzUvegfnpcIAVynnRdoke0pl98d6cCEDDKUwf48nqk78awwabe9KqqiLlJAH7IvQ7m1dYnVhdpUJtLh50htejb0XwRKzpzPMO3osM3Z96Ps9CsStvQk80KuqXXxJnvvt/K/M/tQDMeCfTPX51zikL93+tpi0Kje5TLBFLRVjRXxViT+YjBvgCwZHbsJyxvQWcSBwXDJXwKtaeHlK3Ye0jNaKTL+L06DsePkAVjRJEWp3lBSQIcHO8O+JdXAg0EYiSGQaPGAV0iBM7gAnlrj0hnqa4hHYIhdRHU01laIAmQ1TYgqCGRncsvr6jE/4ekgnD5WwGaB89Iy0gkuYZmBqjDPSqSQnAplnvGiPwrY30aWOXTihHABaEvI9yksGus2fGVP+tmuX370smzhc+yT/QUa10EwAmumLf5tWurNVUhRyWU542Vtyc4oky3/ghP0x0w1r5g0kg1d5prqG0PBAX2kTvThw2DfyIatauIzViI/SsPbUMoPz9NTWczeCa98kdhzhk6Nt35myULv77CikW28jbKLKF4CjCw9zNZvAKqQGYRN+ostVOTXuyxiDyW5pWGsf0QHsodOSOAqob80Z0sMVP9DGcePYbZe7UvN40NXLYf8PGlaRrDQHzi/2TcPR0G3DYKIUixhgpRP7zU+baD8iU3XSZhD/yYMPYefzFikWrPFRZf8PvII0tSOhj7ISMbiaExBrx1UqyDA8m4tPRUoZKvsZsK+QuZzWxB1e1NlgWlGh2W8/0fjCehu/ouWLv7VhznwyMiM8gAl40Tzk9Wi30qJwYObs5V7KwbJNLYMCXbwBzP1SNEVdfJpiANerTr+SM3S+BdXdArhEFnazsP06kKBHwi5g24cRyWaJWf+YOXMoVzLjIqo2g/IAa6KVh7sb0e+kKPuAOg2iBVhSyU7cgUWDVhVEoJju3vhSng0+nlW/DnR0g+c1EIOf+TjoYShc9V8ZlCSZvPTwhhfQ6ySP4qXGDwezo9F9cheZsif1T14T4pFuzUSlVBrOHvkpSm9yHQsGHRNMExcIsMuGTfBajlXu+8jpi/Z3ogwbhtsamjYumNncF60QPGsAioyVoNZapgqJWUlPKqKKoP+3HKl5uLo/rfbr3GENm6dhyUTs7EL6aXeNa4MA+YwDZm2ilvBmWsaD2a4h/IWUzS3zZGuz3l9NbQI5ti/cHl6A+frI9LRrmW8Zi1ZZZis13RaEaEcbXJLBci2hTKPahHzOcE5Wb/g98ar79jHvq46fcIPG3v2TbJo3zY0US1CLqFsKaoXo3FJ1UteG9G61NdLFm+91p0iw5bbQGcrzSxDykye7iD+iHIrMmU60626/YwMcWxrTOvfsJrdtIRp5pBWN+ssmUUomYW+T/I6yfN0nihYstStOjKKYRYPMWn46oDk3F70vM/cP3FYRCb13t8eOrsg1kKEE2YDA599BBqLrtu6VXPhOuXOzmNtG9SS8VvPKT2BC9tkAgfoCUvJhAnHL+6rPGE5Dy9cXFbcL/K1/10re8aeoofHWXlqd4nHYq5xdDbxpe/lAi2V51+cjnqeU1BXkI8yG0kiLCugS/M2mbU5lHTqrDkbPDBuSWNJXd/UqdUStthfVhjogrlmyJBfZEbECMIo+4I02kFjwBzFtOJ/XAKg55osdQKjwEfONGWsxEeRGzDlSiW2XG70ksW2Ii344paGwSFWBWmEAIEW7CIJ9Gxpb3mpXl+ENSJw/fswEsRKAmSVEV+mVBHKlUYfWSgAyXIdtkBMmZxFCM7+kSSwsaUD5XU690/47tk1hEhqLMFkNtTn67dNHAKG6gQirXwrcGnlJWLCR/zeNo7MOc06fVKDVkU/OD4u1IqgmsbBXgvc4hyk1mnJZsp2R2P2EUqMHcR9aC0tB6VVWbOZ8a07diwtvhaf+Tu5rSJoteqwaapdAi7BpXYaHfQD+YqZLDSrV6HoOtTuk+Fmu/5tbbRvuPJwVbHNpTQpAUXWL2JvdpWr3tZJPJCRlHGASLKCcUcmjgAxR7YBQ+WVMz4CUMDjK+4Bb6cQVbnudX/NP65rsCC4eVXZjTNPpeWnYwOu/a7yPP3uwt0AbO1uYMgkglkVsIPDDOYBPfSqkqWm+/OrrEHdehKuhz7hMDURN+voDJTBXGDR0tQzYkU+ssKILVMpseWMvSTi5y1XqrBl1YSA3p0HWkFj1R8OtBjqAtE8SJTr2lg/adP/qPOLO/YRY9cvmbgEuDcd/jkAGMyusAHM0/5xGtjexo11d4j6io1+mkphp7PSHq55n+KK7X+iItJz7nfZUpjGKoaRM+fHMjlBqaFRaxNHjZ1k12+ZOro89Qa5SCuwbgGmIgDETMfeR8CjibSXFT94GiQtiKhywVy1H4agbsutvPuwmXmlHIICaKhJdjDafzAAXLS9+w1OaI17e5Rne8145WH4yJdSR4PSC5N77Q2FBz6PRpT6emRumMTt6em+CnV963jsur4cbQd6pH2XPuT7btmPwaBGwOuwt+mAZZPRD3j+kp18AzP7bww3393RpdFh14UK//CTUGU4X60wfYVutdktdKSFDGCosS/MMi1fRBNqBbLVX+ZrhYc4OZzDwgV3G3WxUycOb99OGU3lGLKRGedMuN6ehFGcxzWptq1WZejBjSb09Jpw59ORhmx98fCxqZO2b90KKaYeO2QGwfa6hjp45IL1VFtoZJsl9Mhpcb4OWfyhkSFLxSOjxah07C+Ez+i0c0ltTfu27B43PIVrymZkbDbhemsSrmBB56TaBmGiL289A7C5tebF+r+Czq5diiQlOAIKkgRqpKmgfptgm37w7rf9MQzPRZvCNgTTVZ2faM1LAmBn16ClKo1h62eLOs5b3vknOAI2QAvaL7yrfE3+tLisvGcEbLVZhCeLfotaVLVXj/qt2DHSMJ4fofqtGXG0rrdF2u0j3U92acKMWE0BR16A/M7nRfYy9qKGx2Dz+mKgF6Q20xcUJIHCNkGSt2ABfbQwr6BNmARW14dGvoYra0tK6ILDm6itG4TfcwXc74UbvA/7O/3ozJKNdhE3lDnZqXazWxUeqY33Lzm0MhDeBvYH9/orPZE7mMUbac0DRuX/Wwz5AC22uBuoHJ0e4qrteQY1f6kp1hFHBYiLUPjSSeF6sE1MWH/CzdaabHIFe44lzhpHNRDXoQnhyY3l3pZWsPWBhWJR9g/38+F5Sxu53Mal8Dx+PzjfmdDOcvgoJpOPwnIktDvnG19dHA6WFVoj4dbIskLfxWEgJBq2oeYnXI0q2FJcsCUq4SpqvkU0PA5cGwWu7VaX5M8pWAIrXuKfU/hP+U1viavXNxfmnevpLbwFdo9NeT5QWr4HXA3zrS7fU/x8ICVEfW+bQx5vuWn7D3mVpyWmHbQlz5zstQ0yDyA4wlif9i9xc1pG2mbi7mdeiddymh+5vR82tGVG65ClIPuq7/4VprZUFKfWAloNoIFbkavpRXYkX+BCV6IsudQMw/y5zKMbJ3jiF1rMGn6kxCiWSgCO/9nxAFuXymA6MlbitHSCwYTcCzsRWj43h0mw/htAi1jG1PDst8+uX6lB461OvTpKZdc7PObw+NkBK/Pu+Mc1hprZhRfiN8NKXrdIUmMiF72XsOyobqyTz8eCv/rxklwgVTvu7bPro4EvOLPdYYgyOBwWXrjGGJ01ZaI/N1bsJykAXLnKyZplbgn6NjXMCjj0ILP0sXaOW6Jl2dDdmDwuHw+e9+GFRrPTYYoyaYt5frNUb01q5U23nb1qjW02MWKVBZgTGAvD7PA8j2rTgApXZ3FdHdlciiP7tqjnDo+ZgbHcCGEURqtHq8hQ5GtttnyKt94tXsAoFSWIzFKdzkwwnNHUzGEna5alJVCgSZa7erCjqzFOHh8H/vqTV/ideLSpYN/qt2NZRjQs20BF7LsOyd9FsjEpF+K0mWR82aoTZVr8RUkO08iISpoE+SEn2GQOwqug5dg+vS0n2L20d9z8El8V/JpXxTIytET21iu/ks2MRJFJvfdE8wR7FU9VhVhW04FZKS8JUOUKkCzUZoUEHSYpfNnPuUpTVXOzqVqZEdv+zg7P8hrDrqB91pJpssQKutVKV0xwjpAGKMsoAyT6Br1Sv6F3ORwkgJnyGOuf1sxYa8AaL99wwnMibQwiBTGGtosn1UGJBzLQL2YgW3c1l20FZOa0tjR9Ovxiuj0dI/xHL0ibhkn9Jypj4su7xRe2um7frMUrpZp+smUnzooY07/tKZBwnNjjOYbEuMJD3k/wgcIOE1/EfpD19FGOHeFCGxhsvNENYMiVeau80LAOSJDoxDKFSXvVilwgq7dmowCZvaF4ehPSHUfVDol/0Azd50UWXK+k3Va4xj1o98mq8F0an8Zgix/lg+7VtqI0LrnT5+TYVNFq91oHFpG17jW2QjLgn7OnZ6muRVxT0breHR8LZNVs+mqiGjnwLdEKPZ9EMRAAp8oJGAiUpPPQOZKvG5Bq4mr6oOqwgzbhNfx3HL2fAqP003G/w19PoDkOq0xZ72SXf8PXFfVtICo4O/3YdDN50/fQWl+GzWsY5s3hucGzoVyXHzgxybp9fa2QNMrhcUZJve31YHPugpWxvfMZjpo93Tg9PWpBtbHagDCfEMl3x5LOWCzpTFYgm3mv/SZF+pVGaWC+yM+wuPgcqQWEV5P01PTB6L8wFl/+Exrxr4h4SDU+/g3bhf+FkM/lEveLy5D9MM+cGEo0CxjJ6gamy8sa57Czxmu8iWoeg83uiIGmusv3kVU6YpCv4Bts8aNbfuhmFIctrlJ3vrvEzDkHtQ8gUTnraVL6IhpGeRszVsNsZAQpOiQWqcvJIQ7reEowSSIKI5cILyuAHsvNw6Rh8rhj0aPvBQh12It6isixM21MigGtQGRFZiFI4ieV6x/4WH+yfA+mZmo130E136kyOVMg+TDnCucKGCR/yvgtFfj9WbAfK9mi75giJ9dsQTkdxMc/LmyYlbofpTFrlZsoku3/pe/LjOEqqTsxtOWMQrunxAuCJTYbWAJ6wRKrgHmTIWfcZO6G9jKaST89WU0irX7yE+kYr2Y1MpmNrIlB/3CCWGkd06VtM82esPGkNk17Un3bentgLKd9y2z2xM3Ji2/9n25BxnczdPPJtyzjhy08kUSeG1bdxxzwwmDm369MCGWKWXicYh1d2JmKbky0X0gqMJTLKdLBXeEwIGTrxQvpdSbQAldeOQ2cvmJf9pCjTAB+BTLhS06tzlN2Yk9d8m7QM76tH0L2lkNxCdzhk59fqTskzLhU9Mr2uv2XUyYFDYxybX3vKTsdpYu96WDZAUfMtMd0xsPnQj+ZjGF9fS4qt16/yzD9uGN0JnAensnoEiwGOo9aJhXV1hZJ7qjf8cWCSBRfJ9JodJdHIzr4WjNaiZUP1biKvpaWyr7CuFpVtQbm1qhfHJVVLPh+K7w3z6vVw6o3meTi/NCckDhf3g5/pzZgZ6b5C2fOK4px/Wu4V3jP8C/iRx0z7q+EnpkGLAz+eum11S4g6dnxOciwwbkuTU9nYR2nfBiRq0Y19vGQNVeqs2sdtBTt9jOGvcRU7N89F27Dp7rKM2LyYY067qgijwvAyyUG0iIMwdtQWhxRpaoCYBWS/Mf9ACPtzXWqgbgeSww01FZGVqnG93Bn6uIf7/komyQ6ZYj9eFevHbACwyPDhr7RzqJ9nbCbKxCOPsPVw/Zo19xYqcVmdYacfrVQ/z2Fsvmqpv0HxxgM8xYcKtMQcpx5XZ2isdkmTpCd+rQm0bW8a0s5Gcu3yA3Qn3Wi+CzOxN3poEB8ipVI+8LpZ3EBM+EIwbzuvQuKxFT9Dior0FnHLCCQ09BhXDr2n3EZtIdbA3MuZ6TOS0r47/92xesL4iv6mmP+J0Xb2WM+xVOZI7cI0aKdO2F2vcRPVOixxXI5tliidxDZyjxxN7dPV7KkzFBYoI42McHJMWZ1kaZnn95tcxqdbpv+HCyp1SfFizbZ1HdcaVt2SJScJuaask+q7KM32BjVTJyXXn5/fLw/H2K06oV/V1+znU3NNfrqfMZCPVeb8JZgZgG5uXRvmgmFPLqWUQPNAT3U/1GMKWUqZUo5xfg/aq6GhYF69DS6zdrVKXqfbeYEWCmHzH+4llfN5cO3VjXN7g6bbdi8wp+35c+qiI6SEgEpTy8sRSp0gC7kU5uy9YWSqiRg+z8JR/qKKx2PmX3i00vv9yp4Ydhp2PBipWHlxw2G95hJVc29LXN1E6O5k+8cPEaHuDxVXic2Tl+XUL1nXVTYqK0yz6Vx0Q/EgMs4sO9KVfzVp+mLbGbEFjSz8nbJK1dlTXHDdm9oyn/zfurnZzYh1PNuLdlEjHPcywOpT94t4xr81Anbt27NJ+/UxKpUewdwUr3ezoYdm5Te6tAIuHBTuLKusJCGH9604t9Nwn6OgNMv3FQePnXepZzbnXUuB/grf3qCsBll0Rcxtl2wCM/K6dvNvMboWtF/JmkAdRmvYI85STqt5lQCMgKRgCPiuz3uvKjfMSqtgpMr0KwptV7wZ+Mp9kxYNh2D7r6+LuoYT2rmMkk/vYWmI6lcu0wnvkX768YEIqUZHSF2MPlNjAqDKuTJB97AE+d76gNc8l8MJeMvcm9UUnHywZjomIPJ39fTD6wsvhvInVAvBtAe3vOCnd+3BENseOomBOLxMsO6o0LpLCo9z26X7ea99ZMqBMs//bmXiUPHZEZmivBEHhF3Lzky7RaCPWthdkmu6CsV33sc9nofkQkIe4yb+uV91/L/YHPYGmXLJmjrxnpaBW/cz6Mn4tFYPBKKUKIyd/SY4g5c5q+N6oD/8AHHusHj67We3AqF3qQgNQuGi/xvcvwrAq7++UTmAIcPaLejVchYpArdudn8td9N04g73ogmZWnUjAqVRkQndL+DDQnRlCtS6RUKWjgEe9dNoOfqK0+h76dHpt9Hk1FRS7CIzOhMBPb42m/WPXTYd5qwyo3vcOwP1va9Ega8aVej5AB3CUuXOvjiqJc8fKmBT4RYm5QM+LZyq/e+/fj2ude3EAcvfQI8gZfiFnp9zy9eZBceTXg1HeUI97uJMfHJqx5HXrtMvCiftuZIFnDVv1iLXZaWkLYMu0tewaVi8sxicKOZQBy5t2JbQ0ws+tw072LHyW3jaB1DnbX2aTYEn67NOtZrQT5GZCAeI3fvAUfqqygl8kAj8SNFGXGgWiW++Pw6XEopL9H1dHv1As/nRsq3TPvFDZNuSqu7wltKMnN87KmIAxrwt5Pjkgc4nR5ZXl3GLXs7wtfWO1ujjkmzgCzqmsHB42R6Ehx3cGviXqU12vR+3stA7K5F/d2l/zPQX3NSxoMDlMP1Aw1xCJWQY21V35CGyIpkyrCk/rkg3dgIiA4CiQIxzRHotLXHq2DRURPHfHGPdMQcKu45i7gH8cRX0udR9ZnkD1Apb3ukGPmMKXUmUs3U02qE4ta7IV407APZpL9zyy2xzP/wAypJ03JLkDEjSYdabgmyR+lxejGUf7DcEsv4gWaSVpZbguzV5QJJ18/h21rbOGhqNcI2D3rzGbbWGMySD7bWGKxR2Ni3tbZBIbZva43p5fMu9m5jYqYe8FH8Rp3c9f/d+F73y+1MfL/7lXYmftD9cvcr3a+2M/HD7tfame6P4sfdr3S/1v1GO4MnIus/qhvxz1gSSyEzs39A7901CAwN/t1sMdXz21MrBDJkfvcehPdFoJcj5Mm805XxcH7am87nbuxSbM5/5eNd1HQkU4u2grs3LurvAZLtLKDsgOD7O4Bfh+bLMTH4l0++ch45ifR7wssLfl73nmiS/hodtPq8J7zsf86N7wLBt7wnvOx/TvTkV9H/8NexXBbbZY9JWdUWmuhxNf6n0kPxP6+7cWeWNKTHHacBfhZ9i/jSoqeJf5w+L8uuwxc8WB62qYkv+acN7va7xJf809jbNR/9vP35dfa2TXypoGp74HYIlfiSf9p8OwL4DdufVcGp80f7ZfFOWfjVZvA9tkqtmLU0f4D5PWFj3m4766IvR9v6nrEkr7fXs6Btp3p7gYlYf8gXUII8cqdEG8GPQXDN+++C5ZkCsK/uCHWClpIC9CXed7hB+cy6DcwSQ0VacFoi3uQsQQN+GW9qQAxjcEWsMyY+zzJqYHbPF6IZoUKJuEgB6MqzyCNDI0QJIdNqSO6XJSJNwlLYCGeyqXIHNRIIokJnSCkqXKZFysDoiSbURGpirYx0q6agEYBxO9GbRBumU3swKqkXVxy/oXzEweMpyV4KVm34ZngpJzkp6b8oyWuNBWqova3jWpXTheK6jKJRvYIoZ8IiclHKqO5H60xbsgVYTlITbVKO0lE6HQOoJ4ty/rXsAlmwTlsC70Q1WUbcw6ev42oQf90CqdPaof4hfQFTWPaF7a01bxCdq5v4yrlroKVneBzDBzDgyZwgmvbo5DdIcMGJrziBF57gx7iEJrVH6ziuKhwavg4d3Kok7XD1dJtEq6C8NSe/4Xuh0RkWyW/VJZyRcaaB9qIOBqpI8TLx4D8nbgqAD8V5I9+bYfV7VcGZbZTKI5c6HORLsoWNJ3WhSghq9XiIhWZGWcEcJ1rbApBslWTICF9SxvRk363ITxmi6HnMLq4HCxBVSPZeXxmbbOV8p22IsQQBMzSEytaSkkbiuc6WhEew2RERiRRZzj+o5MqRUoPDY42rbdMJGKosG+LiGSSxjpMBDAxFPfbuepIURe0wQHARARyFzVBI+hh1gmP7NgyES4VWPIHYDzjWeqZ0NgjUgw09jMdsVeRVyKuHtu1MRm4Zpwwz19Rw7lloCNQLOo420hAvXN7g3E21oWZhzVTLyMeXhLxlvGnhgclF/UTClLfq9irKHhIVtfa3CHmtHrUbbXgcZAABJTNSO/WSFW1UJI5FWCb2rUYoIiAIbX2YosE7IaVX27+DKySIzRqEV5l0qxVLCD9MzHg4EN3RMBgY0rWCf5khjP0eyKoxk6DyeGCCuSxo6ICUly/6RGBTi34MuLtrFzLLVCDXGO9KFVWWsB02IF6AFewOyso0YXguzjhlqHwW7k70UFkr5zwrTUxbyjKeoGp8PA1BK1BE0bWq2NXTMUD9GLObcmPPbAG0sfaAcas6f3hJ2Iu1a98/4xIpAV9SsqgSUzoJQMSxk7yds3fqMAIEKhLZoGA1apjzkualrGj94fV75hpNNSRkN2jWmMF3uXw2c57y1fZe+yDAWK8XY6J6fME+E+DsojLshM1fNJupiOHBPsLnIWhxxsSvyhrCUxtlD4dvh7RZuRhxVHs9ls1Mbtxux1LoHBWg5VImnEaC9YRAspsME++R0gNGb5HwcF1R4ghLORGJg3MwE4ZMIRzjOeOgTwt+P9IhHUtw1La9Y7Q6DAoVvVhKEVQOtDyE246ljPV6l859LRl8iL0JUxaVIiCs6Q5+LiHpe1cigUNQDXhJSazBLmsX7YteFjDJSz/ZlYHzY4abbZ3EEm7FhJZB5pXnMDTLo4wFzqWcAY6zrdzCKmVLZBw+iiNDVejcqgDsfU2ZoQy/wtCNwuBLFqTpEiZcMVoLd25NOAV1qBN2f9X0ZJf9eFjUARNfhttkS5lwIUyo9zhp6L0nLTsQUhULsIHAKEYAAY9DR8cMm3VY7YiDB9REaE0DCOGnEldUkVBF4IuYcRM+ZkywAKCXbLRiCM/glidyCKpCda5CvWLLRVVTSqhGgauj2Nx3oEJ9xOcOo9D5XBd89/OoDZ73IXHsIhZq4QmZVKHijXKip19R3DqcQC3dXVIQmyVNqeusoiDV0fMeOqKwNaTx2pi1YZoEjX2MC1zdDx+Ujv0+FuB1VR+EqqlP11ZIVuDdgK9G+RzyXlhW3WCztTAzpymmQT81mTZh32AGQtg6GWTX68pQaDGyubD6sEE3BCQ1FQBwjcgUJfucidNMkNReOaI6zTijALD4UdXm9UNHcZ0sKOgeaBjBVoXRzbGt4RhtXftnLGIrt0CZ6cK4cHEWEBR1qrY3HOJcJ4TJvRsd7HQC7wsKPuo4uGHsagbleiE6yArWtqO0vbItygqRj8QOENvienqiiANzZeTETfpcbVYdIOLpdHOT7OSbJnbcMRGGc+2cFppOnuyKeIDyisoO6prS1K5YzctuTpFVcvobVIX59cSmKPP6gc1V3dIpAbS+TmQAFLsVXoTofy73cGte+zLoPgNtg37fygm9BWXWIkFtXl63EO7CGcX+4dPXqFXJmxuChU2KDZew0awpnKsOthCswInBZqwPMpwoSYKhA2LPeRkk9diH4fzc/0V55FAEH70XA74LJyLW3B8zD7UVW93rloRGo9GIXMF/LoF98tFjk6g9Wknjd49NFVXSbeCJUdkRXZSKV9NcewRfb2Oe7NM3ELG3j8FAiwSq6gyq7K0zYh/tBH4FTvEQ3HkdPrjv2InrD4S+GxVkNkZgnPIw1hDoNPHBvjENHGGAIz7MY4cGiBH0qibjmK0JxOrHjQoBMRwGN4wANOAtImYTRnFCO+VA1K4IEnolDfvGik5kNXEQV+gaKxsst5hC68KybpVYGowGM8oB+rwJLGtmCnGQFJivcAaTlQjMrrViBTt1uBOqYesbOzR9r2WIo5rFbubogJiuBauwNy49rPdlxrMsNsNuMEuD3KA/v86dpXN/Q8sXd90gZRfBcVXruRBioCGXwe9LBtG8AcA1jPDUqvWKWXoCQuUyTN/8cqcun1nvM+9hjtOrzXZkT2md2U6QXOGu0Ljnnzkfye00h+1hHpnOqqPHgkdpbT5q7uELXNT4KuE1/PgxdKpIHuQtQ5K92VjXjP57ThlA+n4bL0zKozN2BIC8/1xatEgBlFuM+yVaJOaT/NSJBqe8m286tTtrGm0L1YuqHwRYtdiAcq8FkQlp0rIEjjmFTAEQgElYRRBkNpnUG4AEQ/0n7sWEbucJLuoJZfzj80pIvXLx0fa2yy5Pu3qFo6luRjQtBLhMuOF0o1iXyQSBWe8jJdS5cL5vqO51ZegDbwOgzyJAHeMXfWQnDyiu9/TbU1Kx8o/fX1Fo60ggaVY0obHEGB7C5/kP5IkksayI+w0J1ZJFpCOBtN6FMHh6DQpegLM1CRcVu1wse9eq1NbKZPTdv4hcQVXmEcy2h7/T743kHXexNFby+oyRbHKUCZUPAvgMMBOQCa+6Masq0GOht6ahaOt7aRDgwsHAl7fXMfPksBw0nHENHyWrsz5vT1+bx8Y1KxXgju6+Ht4QvdkL0AlZ/Mp9hQMDrQKIG17A4UBwAN0ArYLZ8kVYKDGu9ktAs65GVHIaArtqZz/nlLe+f4pBddnh/KiHo9R1n43Y1+AiSkKESLx7FG6SV9LVHBoRqoo6mP3TyseoNxNVCAld1eASBVxzPKVOM3F92a/0zPwQxkSXeaYWRdmvT7CUOZPBk2oR+cIf0UGHJ/gTRi2NDc56PCQM5B2r1vaa/pUxJB3M1Qs05qPU5RTtQNiBWHNu1x74pKlmmS30G858IjJR8zaxkRZLo94WC19QloraemoLgDFgZ9r97TTCk0xfRN5OpAb1ZEFqGVXuBGgNwSWOrlIHAXW+U4sDDrO2WzivpjZOjqp5getLTT9ytZ4LJGgFWjaWSKcakla6C+UebfeMlyDJ7RLBSz8UfHXeNXI1uvmWXRoen6CLG2QhbhMLBw+xw6UD8F6m5+JYDQTb36fqniNQ6RKWH0Um2uw3LLoaB8Z8YtvOwUnAot7hvffySKKf9kiR3hfV6tMYPMkyqyZ1nxA6kS6XNP/svjdK/XJzzXJSVvNC48ITKGHvmyFSLuJS5+hk0ckHF+faK+9K8YOWdKiUS9K4BZG55Y0r6dGAoEkymrZOae2wNVZD6a+IAghTyy9Y4xg59kQp12N7q1ux2XVWAJgWeMMcV83UVVZ+3jaEn72rGvhhYRymWwQuRrIpDArk+rlaN2Nss02FeAT673J659WfWo0PyiEIlowzymRhA5UjWcIGYw+kDgyvqGxqHjQLWBiFaIrpX904dSYV2vJb0xu/1CeTrWZvNRw5frmOMouBDBlnaDBGrV3cai3VFbAAepF5cjEAd7cj7yblMwG1rekdiVMcWDHnHzXKWB7c1LjvieblrOr4XBj0RYLrAH3HLupC7bQlDxhTH5/yypTJa32QrLsNogeszULJsHdMgkRxVmm8h2fPvUIJ1l2s5Xiu5NpQj4A9HCZicjA3aQBIm9jsJ5VVx1ZR73ks0rEOqzbBfjAtalEr0u0813UIix2iQBz0lGmJ0WNrv4dDzmFMUoQwtyQ22iCgX5ZzBLI7cSz7cktV3Ypi6+6c4KpdtTqQ1s5Wq7Egy7aKOaJY8ksbViGo86PPUd2OGi1TAAKrKXPeArAigMIPItp0xUwREeDhOV2L0rmpsSjshgektJHeBvEDPcN/MOZtDs6GfGzA6XK70nSPpFMf6emECTDOCUyJyln6AgAXPl7kDkftUZsut0rADLFaFcF9McXd9KL6RPUytYj03qlVC6ZhKaGwdDuWvD4oY6BGu8AbRiJ2Sk8OHUESQ+RwIiwhTUJZS3GIG82+jkubVXgwKrSX1jfQ6/Dy8kKCu2KUgadVeh6eq1vczmeEaXI7jwltxLZ7vR7oCnmrnKTeh0PphLYdvgvNeYiHnNP95Vf8gCFuReM3jZUi5uWQZ0/7X7rkMiczlWdGxi7bwr2NpXe7irar1MhydAWSUZnqbBhzx+wY7CZAsre92jGDPfk6Zifdhjnw9ieqnSFh6ak77UxBj8MPL8+QS4FLwjQNuYTbRMeszUZ8JPqXYbYMubRXmPpjzSUXFaAymd+quoePv4JddeeFE4NqLnb4FGv2WIsjCKbx8rzyo5WAbseC11+MvMwtvG8YbORwu7FqPXBIdlH6AdD+hIiEDM54rX+yIZkpACb8XCtV0FE0KFjKuJqr9jw3vQ9GI1iwXFmQHVrq2wkxNe4hJRsB+oVnUb4wtXgXKn9AQIMfu9EBAOENcD0hT4qOBnfVDoQ8bGDWvN1ADTR+/3nltpXPs9VDHINirw9DadyGFCmnq6bAx3CMMax7OVNsMKKs6Nz/MB44EQe7T/eBimqs1Ge86YqgvNAMhh6NzhfGVeYjiLFYyIzPkUGRAb9SYFe1eEo6/14niNwePdDXGJLRK1zqL/eTfwM+g0cPdkxQ2XUq+T+QAIA5pjIns2f1g4Jnb18cJ3NszIqImEdwtzFQP86v5I8XiRNGK1PGAX2WBROZ56EiQxlqoHOUr1TBAaeqattLYaaypvHi88MpULyzTaE7GeaqIoTt/Vv6b4QgIB3/7ZXRj/VSfBFN/g1C07r4Bi2vcrj6/HV9s8oSoAsCIMDepS/LbS3R5+dDZu+6iMETQC8F8ZGflFxwIgVWKVeFhLjVCUq+PrFalnIEMOTLVSojGQkLSdaShwQpidJpT0jdrQcnYR+demZM6VKJWMM1gS4TkQnw457T4Zd5Sz4B8aRpd3ueTkR0bXTMQ0lqcx5rnRIlOE+QJdYFlR7Lb1Y0s1ZUBxHdlcgeaKFs0rQBb/3FNso6Lu/9eJ+RJxVPstUXI0UYF040vxMEXlL4LJhtlXK/wjEiMhSVyv8sxzRddzGiLqypuSlrU4qETR4REXP9ZwmGCmyuJWZZba0NVll+u9U9yW+t0/xEdflTpfbkYthiM/1vnym7fXVwdh2kDupU77oFtjjVqtjHeiLOXvdQA+4A+fsAMdh7dBUoCKArSOQXJAR0VoqESglgB1leEF2PCkHRlULyMLew2KgvCjRlFYoFlyvFzj04pnk+q+dFdNmkSKMK96rZTh00XVXL/6nTqIxIvDAxIgWJlaBaiXax6tSqYy9JiTItqhVqlKZEoyYV6tSiOXHgHFbR3YrubqL32sq7+xvej/nQee5jDcYHG3+9jtcqlr0H8PwqizlyR4ewCr6x+3Id0AJVq0arxSaHLxG6hG/taMUcdi/Hr+7gA3Yq5u5jLrCysRAqTLgIkaJEixErTrwEiZIkS5EqTboMmbJky5HLjDkLlqxYs2HLjj0Homf8Mpw4c+HKzdEj8D7dRDXqNGj+z4b81P4nGpcp5aCw1TZBVKxjQIkhHgU77bLdDsedcMgha6y1DMtSJvgE/ATIU0CVv/3BgCPfK73GTZk0bYGFhoIjD4QogQop+mixT4bQjBg7ZqblDhguEkawzVShSrVKtWosVueNFo2aNLipQ6s2LUVBuw5dunVaoscWEz6YrN+APu+MOOOUMhsU2eh3xUXDa5VOO+uc8y646JIqjCuqXbXQJpu9d90NNW54ZInPXnoVMUgjHxlkUXAUFd8y0qTLkClLNgQkFHTfAgPbd28DB4+AiISMIgcVDR1DLma3/WyeXwS75bdY2D2Ig4uHT0BIRExCSkZOQUlFTRPa0IUeGVdDcU2n8ORwQweHG9l5ppbD0QIyG4/HFc7A4fMcfNgxDUNh4RweXxwBHFTDHdGX0wZHk1Ec1XymMnF1XPXEmBNVJ10h+hzWSOo+3qWZvv14D3vELmTInn4LGU7fdLyJxIej1wBIAgAEdkyAlAAA7IBAxgSAACn7+jSukC9IgIRIhMRIgqRIizhIh/QIQIZc7gipxH9L3TodOfoZ+Bw+EiAJ4iJOrvQEefz4iuOV189gfLi8s6PSaXlVNaasTJAbryF0TEzH8YaKylt/YdawiKmqMDKBCSE5OPfX/GusxrqCPK0aNpX9x2enyfGklXKze+omeRqsn/fVk3YkceeWoPEDaS38ELzAhxP61etyNbFGVwJAPHwyzgnN1GKPw91AyMNs5OayLQbC7qAnMNE2IeIdvF0tV02IOrWp13pSmjK30+Ebxwh5lqZqLeczELdhYqgl9ELCrTRj6yhgIGluwElobyDliz6uiA7Vq6rdRGXd9IsXWBJ/IDhFhmrmXAq0EVNIrdEZOkcfQBflUCufoZ1LCyGgC+gi+hH6wHTvlzH147KElZuTZQpMG0LOBQA=";

  // src/main.js
  var active;
  var face;
  var light = matchMedia("(prefers-color-scheme: light)").matches;
  var forwarded = /* @__PURE__ */ new WeakSet();
  var bytes = (size) => size.toLocaleString("en-US") + " bytes";
  var dimensions = (w, h) => w + " × " + h;
  async function inspect(file) {
    if (file.size > 1e7) throw Error("choose a file up to 10,000,000 bytes");
    const data = new Uint8Array(await file.arrayBuffer());
    const tag = (i) => String.fromCharCode(...data.subarray(i, i + 4));
    if (tag(0) === "GIF8") return { type: "image/gif", gif: readGif(data) };
    if (data[0] === 255 && data[1] === 216) return { type: "image/jpeg" };
    if (tag(0) === "PNG") {
      const view = new DataView(data.buffer);
      for (let p = 8; p + 8 <= data.length; p += view.getUint32(p) + 12) {
        if (tag(p + 4) === "acTL") throw Error("convert animated png to gif first");
        if (tag(p + 4) === "IDAT") break;
      }
      return { type: "image/png" };
    }
    if (tag(0) === "RIFF" && tag(8) === "WEBP") {
      if (tag(12) === "VP8X" && data[20] & 2) throw Error("convert animated webp to gif first");
      return { type: "image/webp" };
    }
    throw Error("choose a jpeg, png, gif or static webp");
  }
  async function open(input, file, target) {
    active?.close();
    const host = document.createElement("div");
    host.id = "osu-crop";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = editor_default2;
    const style = document.createElement("style");
    style.textContent = editor_default;
    root.append(style);
    if (!face) {
      face = new FontFace("osu crop plex", "url(" + ibm_plex_mono_latin_400_normal_default + ")");
      document.fonts.add(face);
    }
    document.body.append(host);
    const $ = (selector) => root.querySelector(selector);
    const dialog = $("dialog"), stage = $(".stage"), frame = $(".frame");
    const apply = $("#apply"), slider = $("#zoom"), status = $("#status");
    const original = $("img");
    let crop, result, drag, busy = false, frameHeight;
    const urls = /* @__PURE__ */ new Set();
    const resize = new ResizeObserver(render);
    const session = active = { close };
    function close() {
      if (active !== session) return;
      active = null;
      resize.disconnect();
      dialog.close();
      host.remove();
      for (const url of urls) URL.revokeObjectURL(url);
    }
    function check() {
      if (active !== session || !host.isConnected) throw Error("editor closed");
      if (!input.isConnected || input.matches(":disabled") || !input.matches(target.field) || !input.closest(target.zone))
        throw Error("upload unavailable — reopen the file picker");
    }
    function report(message, error = false) {
      status.classList.toggle("error", error);
      status.textContent = message;
    }
    function load(img, blob) {
      img.src = URL.createObjectURL(blob);
      urls.add(img.src);
      return img.decode().catch(() => {
        throw Error("cannot decode image");
      });
    }
    function render() {
      if (!crop || !stage.clientWidth) return;
      frameHeight = Math.floor(Math.min(stage.clientWidth * 0.91 / target.ratio, stage.clientHeight * 0.88));
      frame.style.width = frameHeight * target.ratio + "px";
      frame.style.height = frameHeight + "px";
      if (result) return;
      original.style.transform = "matrix(" + crop.matrix(frameHeight) + ") translate(-50%, -50%)";
      slider.value = Math.round(crop.zoom * 100);
      $("output").value = slider.value + "%";
      $("#size").textContent = dimensions(crop.outputHeight * target.ratio, crop.outputHeight);
    }
    function edit() {
      if (result) {
        URL.revokeObjectURL(result.img.src);
        urls.delete(result.img.src);
        result = null;
      }
      frame.replaceChildren(original);
      stage.classList.remove("review");
      $("#back").hidden = true;
      $("#controls").hidden = apply.hidden = false;
      $("#label").textContent = "crop";
      apply.textContent = "preview";
      report("");
      render();
    }
    for (const name of ["mousedown", "click", "keydown", "keyup", "keypress"]) {
      root.addEventListener(name, (e) => e.stopPropagation());
    }
    const theme = $("#theme");
    function setTheme(isLight) {
      light = isLight;
      dialog.classList.toggle("light", light);
      theme.title = light ? "switch to dark mode" : "switch to light mode";
      theme.setAttribute("aria-label", theme.title);
    }
    setTheme(light);
    theme.onclick = () => setTheme(!light);
    $("#target").textContent = target.name;
    $("#ratio").textContent = target.ratio + ":1";
    $("#close").onclick = $("#cancel").onclick = close;
    dialog.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    dialog.showModal();
    try {
      let submit = function({ blob, img }) {
        check();
        if (!fits(target, img.naturalWidth, img.naturalHeight, blob.size)) throw Error("invalid output");
        const transfer = new DataTransfer();
        const name = (target === cover ? "cover." : "avatar.") + blob.type.slice(6);
        transfer.items.add(new File([blob], name, { type: blob.type }));
        input.files = transfer.files;
        if (input.files[0]?.size !== blob.size) throw Error("cannot attach file");
        const event = new Event("change", { bubbles: true });
        forwarded.add(event);
        close();
        input.dispatchEvent(event);
      };
      const { type, gif } = await inspect(file);
      check();
      const source = file.type === type ? file : file.slice(0, file.size, type);
      await load(original, source);
      check();
      const { naturalWidth: w, naturalHeight: h } = original;
      if (!w || !h || w > 5e3 || h > 5e3) throw Error("maximum input dimensions are 5000 × 5000");
      if (gif && (gif.reader.width !== w || gif.reader.height !== h)) throw Error("invalid gif dimensions");
      crop = new Crop(w, h, target);
      $("main").hidden = false;
      $("#file").textContent = $("#file").title = file.name;
      $("#meta").textContent = dimensions(w, h) + " · " + type.slice(6) + (gif ? " · " + gif.frames.length + " frames" : "");
      resize.observe(stage);
      edit();
      const change = (action) => {
        if (busy || result) return;
        action();
        render();
      };
      $("#reset").onclick = () => change(() => crop.reset());
      $("#left").onclick = () => change(() => crop.rotate(-1));
      $("#right").onclick = () => change(() => crop.rotate(1));
      $("#horizontal").onclick = () => change(() => {
        crop.fx *= -1;
        crop.x *= -1;
      });
      $("#vertical").onclick = () => change(() => {
        crop.fy *= -1;
        crop.y *= -1;
      });
      slider.oninput = () => change(() => crop.magnify(slider.value / 100));
      stage.onwheel = (e) => {
        e.preventDefault();
        const box = frame.getBoundingClientRect();
        change(
          () => crop.magnify(
            crop.zoom * Math.exp(-e.deltaY * (e.deltaMode ? 0.04 : 15e-4)),
            (e.clientX - box.left - box.width / 2) / frameHeight,
            (e.clientY - box.top - box.height / 2) / frameHeight
          )
        );
      };
      stage.onpointerdown = (e) => {
        if (e.button || !e.isPrimary || busy || result) return;
        stage.setPointerCapture(e.pointerId);
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      };
      stage.onlostpointercapture = () => {
        drag = null;
      };
      stage.onpointermove = (e) => {
        if (drag?.id !== e.pointerId) return;
        change(
          () => crop.move(crop.x + (e.clientX - drag.x) / frameHeight, crop.y + (e.clientY - drag.y) / frameHeight)
        );
        drag.x = e.clientX;
        drag.y = e.clientY;
      };
      stage.onkeydown = (e) => {
        const move = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
        if (!move) return;
        e.preventDefault();
        const step = (e.shiftKey ? 10 : 1) / crop.outputHeight;
        change(() => crop.move(crop.x + move[0] * step, crop.y + move[1] * step));
      };
      async function progress(width, i) {
        report("encoding " + width + "px · " + i + "/" + gif.frames.length);
        await new Promise((resolve) => setTimeout(resolve, 0));
        check();
      }
      async function preview() {
        report("preparing preview…");
        const keep = gif && crop.unchanged && fits(target, w, h, source.size);
        const blob = keep ? source : gif ? await animate(crop, gif, progress) : await still(crop, original, check);
        check();
        const img = new Image();
        img.alt = "upload preview";
        await load(img, blob);
        check();
        const width = img.naturalWidth, height = img.naturalHeight;
        if (!fits(target, width, height, blob.size)) throw Error("result outside upload limits");
        const frames = gif ? (keep ? gif : readGif(new Uint8Array(await blob.arrayBuffer()))).frames : null;
        check();
        if (gif?.frames.length > 1 && frames.length < 2) throw Error("animation lost");
        result = { img, blob };
        frame.replaceChildren(img);
        stage.classList.add("review");
        $("#controls").hidden = true;
        $("#back").hidden = false;
        $("#label").textContent = "output";
        $("#size").textContent = dimensions(width, height) + " · " + blob.type.slice(6) + (frames ? " · " + frames.length + " frames" : "");
        const reduced = frames && frames.length < gif.frames.length;
        report(bytes(blob.size) + (reduced ? " · fewer frames" : ""));
        apply.textContent = "upload";
      }
      $("#back").onclick = edit;
      apply.onclick = async (event) => {
        if (busy || result && event.detail > 1) return;
        busy = true;
        const controls = root.querySelectorAll("#controls button, #zoom, #apply");
        controls.forEach((el) => {
          el.disabled = true;
        });
        try {
          check();
          if (result) submit(result);
          else await preview();
        } catch (error) {
          report(error.message, true);
        } finally {
          busy = false;
          controls.forEach((el) => {
            el.disabled = false;
          });
        }
      };
    } catch (error) {
      report(error.message, true);
    }
  }
  function intercept(e) {
    if (forwarded.has(e) || !(e.target instanceof Element)) return;
    const drop = e.type === "drop";
    for (const target of [avatar, cover]) {
      const zone = e.target.closest(target.zone);
      if (!zone) continue;
      const input = drop ? zone.querySelector(target.field) : e.target;
      if (!input?.matches(target.field)) continue;
      const files = drop ? e.dataTransfer?.files : input.files;
      if (!files?.length) return;
      const file = files[0];
      e.stopImmediatePropagation();
      e.preventDefault();
      input.value = "";
      if (!input.matches(":disabled")) open(input, file, target);
      return;
    }
  }
  window.addEventListener("change", intercept, true);
  window.addEventListener("drop", intercept, true);
  for (const name of ["turbo:before-cache", "turbo:before-render", "pagehide"]) {
    window.addEventListener(name, () => active?.close(), true);
  }
})();
/*
// (c) Dean McNamee <dean@gmail.com>, 2013.
//
// https://github.com/deanm/omggif
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to
// deal in the Software without restriction, including without limitation the
// rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
// sell copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
// FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
// IN THE SOFTWARE.
//

The MIT License (MIT)
Copyright (c) 2017 Matt DesLauriers

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE
OR OTHER DEALINGS IN THE SOFTWARE.


Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-ThinItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-ExtraLight.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-ExtraLightItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Light.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-LightItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Regular.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Italic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Medium.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-MediumItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-SemiBold.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-SemiBoldItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Bold.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-BoldItalic.ttf: Copyright 2017 IBM Corp. All rights reserved.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/
