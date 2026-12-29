import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { scrollProgress, scrollTopForProgress } from '../../lib/client/file-edit/scroll-sync.js'


describe('编辑对照预览的滚动进度映射', () => {
  it('按可滚动范围的比值换算，顶部与底部对齐', () => {
    assert.equal(scrollProgress(0, 1000, 400), 0)
    assert.equal(scrollProgress(300, 1000, 400), 0.5)
    assert.equal(scrollProgress(600, 1000, 400), 1)
    assert.equal(scrollTopForProgress(0, 1000, 400), 0)
    assert.equal(scrollTopForProgress(0.5, 1000, 400), 300)
    assert.equal(scrollTopForProgress(1, 1000, 400), 600)
  })

  it('越界进度夹到 0..1，结果取整', () => {
    assert.equal(scrollProgress(-20, 1000, 400), 0)
    assert.equal(scrollProgress(9999, 1000, 400), 1)
    assert.equal(scrollTopForProgress(-1, 1000, 400), 0)
    assert.equal(scrollTopForProgress(2, 1000, 400), 600)
    assert.equal(scrollTopForProgress(0.3333, 1000, 400), 200)
  })

  it('没有可滚动范围或非法数值时回退 0', () => {
    assert.equal(scrollProgress(10, 400, 400), 0)
    assert.equal(scrollProgress(10, 300, 400), 0)
    assert.equal(scrollTopForProgress(0.5, 400, 400), 0)
    assert.equal(scrollProgress(Number.NaN, 1000, 400), 0)
    assert.equal(scrollTopForProgress(Number.NaN, 1000, 400), 0)
    assert.equal(scrollProgress(10, Number.POSITIVE_INFINITY, 400), 0)
  })
})
